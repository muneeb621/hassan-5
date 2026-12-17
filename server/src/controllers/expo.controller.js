import mongoose from 'mongoose';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Application from '../models/Application.js';
import Session from '../models/Session.js';
import EventRegistration from '../models/EventRegistration.js';
import SessionRegistration from '../models/SessionRegistration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  escapeRegex,
  getPagination,
  paginated,
  slugify,
} from '../utils/helpers.js';
import { emitToExpo } from '../services/realtime.service.js';

const MANAGER_ROLES = ['admin', 'organizer'];

async function uniqueSlug(title, excludeId = null) {
  const base = slugify(title) || `expo-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Expo.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    candidate = `${base}-${++counter}`;
  }
  return candidate;
}

const assertCanManage = (expo, user) => {
  if (user.role === 'admin') return;
  if (String(expo.organizer?._id || expo.organizer) !== String(user._id)) {
    throw ApiError.forbidden('You can only manage expos that you organize');
  }
};

function assertDateOrder(startDate, endDate) {
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
    throw ApiError.badRequest('End date must be after the start date');
  }
}

export const listExpos = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { limit: 9 });
  const filter = {};
  const isManager = req.user && MANAGER_ROLES.includes(req.user.role);
  const manageScope = req.query.scope === 'manage' && isManager;

  if (req.query.status) {
    filter.status = req.query.status;
  } else if (!manageScope) {
    filter.status =
      req.query.includePast === 'true'
        ? { $in: ['published', 'live', 'completed'] }
        : { $in: ['published', 'live'] };
  }

  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ title: regex }, { tagline: regex }, { tags: regex }, { 'venue.city': regex }, { theme: regex }];
  }
  if (req.query.theme) filter.theme = req.query.theme;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.organizer && mongoose.Types.ObjectId.isValid(req.query.organizer)) {
    filter.organizer = req.query.organizer;
  }

  const sort = req.query.sort === 'latest' ? { createdAt: -1 } : { startDate: 1 };

  const [items, total] = await Promise.all([
    Expo.find(filter)
      .populate('organizer', 'name avatar role')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Expo.countDocuments(filter),
  ]);

  const ids = items.map((item) => item._id);
  const [boothRows, regRows] = await Promise.all([
    Booth.aggregate([
      { $match: { expo: { $in: ids } } },
      {
        $group: {
          _id: '$expo',
          total: { $sum: 1 },
          allocated: { $sum: { $cond: [{ $eq: ['$status', 'allocated'] }, 1, 0] } },
        },
      },
    ]),
    EventRegistration.aggregate([
      { $match: { expo: { $in: ids }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$expo', count: { $sum: 1 } } },
    ]),
  ]);

  const boothMap = Object.fromEntries(boothRows.map((row) => [String(row._id), row]));
  const regMap = Object.fromEntries(regRows.map((row) => [String(row._id), row.count]));

  const enriched = items.map((item) => {
    const booths = boothMap[String(item._id)] || { total: 0, allocated: 0 };
    return {
      ...item,
      boothCount: booths.total,
      allocatedBooths: booths.allocated,
      exhibitorCount: booths.allocated,
      registrationCount: regMap[String(item._id)] || 0,
    };
  });

  res.json({ success: true, data: paginated(enriched, total, { page, limit }) });
});

export const getExpoDetail = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug };

  const expo = await Expo.findOne(query).populate('organizer', 'name avatar email title');
  if (!expo) throw ApiError.notFound('Expo not found');

  const canSeeDraft =
    req.user && (req.user.role === 'admin' || String(expo.organizer?._id) === String(req.user._id));
  if (expo.status === 'draft' && !canSeeDraft) throw ApiError.notFound('Expo not found');

  Expo.updateOne({ _id: expo._id }, { $inc: { views: 1 } }).exec();

  const [registrationCount, boothRows, sessionCount, myApplication, myRegistration] =
    await Promise.all([
      EventRegistration.countDocuments({ expo: expo._id, status: { $ne: 'cancelled' } }),
      Booth.aggregate([
        { $match: { expo: expo._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Session.countDocuments({ expo: expo._id }),
      req.user?.role === 'exhibitor'
        ? Application.findOne({ expo: expo._id, exhibitor: req.user._id })
            .sort({ createdAt: -1 })
            .populate('booth', 'code hall status')
            .lean()
        : null,
      req.user
        ? EventRegistration.findOne({ expo: expo._id, attendee: req.user._id }).lean()
        : null,
    ]);

  const boothStats = { total: 0, available: 0, allocated: 0, pending: 0, blocked: 0 };
  boothRows.forEach((row) => {
    boothStats[row._id] = row.count;
    boothStats.total += row.count;
  });

  res.json({
    success: true,
    data: {
      expo,
      stats: { registrationCount, sessionCount, ...boothStats, views: expo.views + 1 },
      myApplication,
      myRegistration,
    },
  });
});

export const getExpoExhibitors = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug };
  const expo = await Expo.findOne(query).select('_id');
  if (!expo) throw ApiError.notFound('Expo not found');

  const applications = await Application.find({ expo: expo._id, status: 'approved' })
    .populate('exhibitor', 'name avatar company bio title email')
    .populate('booth', 'code hall size')
    .sort({ createdAt: 1 })
    .lean();

  const exhibitors = applications
    .filter((application) => application.exhibitor)
    .map((application) => ({
      ...application.exhibitor,
      booth: application.booth,
      category: application.category || application.exhibitor.company?.category,
      products: application.products?.length
        ? application.products
        : application.exhibitor.company?.products || [],
    }));

  res.json({ success: true, data: { exhibitors } });
});

export const myExpos = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { organizer: req.user._id };
  const expos = await Expo.find(filter).sort({ startDate: -1 }).lean();
  const ids = expos.map((expo) => expo._id);

  const [boothRows, appRows, regRows, sessionRows] = await Promise.all([
    Booth.aggregate([
      { $match: { expo: { $in: ids } } },
      {
        $group: {
          _id: '$expo',
          total: { $sum: 1 },
          allocated: { $sum: { $cond: [{ $eq: ['$status', 'allocated'] }, 1, 0] } },
          available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
        },
      },
    ]),
    Application.aggregate([
      { $match: { expo: { $in: ids }, status: 'pending' } },
      { $group: { _id: '$expo', count: { $sum: 1 } } },
    ]),
    EventRegistration.aggregate([
      { $match: { expo: { $in: ids }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$expo', count: { $sum: 1 } } },
    ]),
    Session.aggregate([
      { $match: { expo: { $in: ids } } },
      { $group: { _id: '$expo', count: { $sum: 1 }, attendees: { $sum: { $size: '$attendees' } } } },
    ]),
  ]);

  const map = (rows) => Object.fromEntries(rows.map((row) => [String(row._id), row]));
  const boothMap = map(boothRows);
  const appMap = map(appRows);
  const regMap = map(regRows);
  const sessionMap = map(sessionRows);

  const enriched = expos.map((expo) => {
    const key = String(expo._id);
    const booths = boothMap[key] || { total: 0, allocated: 0, available: 0 };
    return {
      ...expo,
      stats: {
        booths: booths.total,
        allocatedBooths: booths.allocated,
        availableBooths: booths.available,
        pendingApplications: appMap[key]?.count || 0,
        registrations: regMap[key]?.count || 0,
        sessions: sessionMap[key]?.count || 0,
        sessionRegistrations: sessionMap[key]?.attendees || 0,
      },
    };
  });

  res.json({ success: true, data: { expos: enriched } });
});

export const createExpo = asyncHandler(async (req, res) => {
  const body = req.body;
  assertDateOrder(body.startDate, body.endDate);

  const expo = await Expo.create({
    ...body,
    slug: await uniqueSlug(body.title),
    organizer: req.user._id,
    status: body.status || 'draft',
    isFeatured: req.user.role === 'admin' ? Boolean(body.isFeatured) : false,
  });

  const populated = await expo.populate('organizer', 'name avatar');
  res.status(201).json({ success: true, message: 'Expo created', data: { expo: populated } });
});

export const updateExpo = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.id);
  if (!expo) throw ApiError.notFound('Expo not found');
  assertCanManage(expo, req.user);

  const startDate = req.body.startDate || expo.startDate;
  const endDate = req.body.endDate || expo.endDate;
  assertDateOrder(startDate, endDate);

  Object.assign(expo, req.body);
  await expo.save();

  emitToExpo(expo._id, 'expo:updated', {
    expoId: String(expo._id),
    status: expo.status,
    title: expo.title,
  });

  res.json({ success: true, message: 'Expo updated', data: { expo } });
});

export const updateExpoStatus = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.id);
  if (!expo) throw ApiError.notFound('Expo not found');
  assertCanManage(expo, req.user);

  expo.status = req.body.status;
  await expo.save();
  emitToExpo(expo._id, 'expo:updated', { expoId: String(expo._id), status: expo.status });

  res.json({ success: true, message: 'Status updated', data: { expo } });
});

export const deleteExpo = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.id);
  if (!expo) throw ApiError.notFound('Expo not found');
  assertCanManage(expo, req.user);

  const sessions = await Session.find({ expo: expo._id }).select('_id').lean();
  const sessionIds = sessions.map((session) => session._id);

  await Promise.all([
    Booth.deleteMany({ expo: expo._id }),
    Application.deleteMany({ expo: expo._id }),
    Session.deleteMany({ expo: expo._id }),
    SessionRegistration.deleteMany({ session: { $in: sessionIds } }),
    EventRegistration.deleteMany({ expo: expo._id }),
    expo.deleteOne(),
  ]);

  emitToExpo(expo._id, 'expo:deleted', { expoId: String(expo._id) });
  res.json({ success: true, message: 'Expo deleted' });
});
