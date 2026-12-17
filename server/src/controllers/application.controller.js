import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, getPagination, paginated } from '../utils/helpers.js';
import {
  emitToExpo,
  emitToUser,
  notify,
} from '../services/realtime.service.js';

async function releasePendingBooth(boothId, exhibitorId) {
  if (!boothId) return;
  await Booth.updateOne(
    { _id: boothId, status: 'pending', reservedBy: exhibitorId },
    { $set: { status: 'available', reservedBy: null, application: null } },
  );
}

export const createApplication = asyncHandler(async (req, res) => {
  if (req.user.role !== 'exhibitor') {
    throw ApiError.forbidden('Only exhibitor accounts can apply for booths');
  }

  const expo = await Expo.findById(req.body.expo);
  if (!expo) throw ApiError.notFound('Expo not found');
  if (!['published', 'live'].includes(expo.status)) {
    throw ApiError.badRequest('Applications are not open for this expo');
  }

  const existing = await Application.findOne({
    expo: expo._id,
    exhibitor: req.user._id,
    status: { $in: ['pending', 'approved'] },
  });
  if (existing) {
    throw ApiError.conflict('You already have an active application for this expo');
  }

  const application = await Application.create({
    expo: expo._id,
    exhibitor: req.user._id,
    companyName: req.body.companyName,
    contactName: req.body.contactName || req.user.name,
    contactEmail: req.body.contactEmail || req.user.email,
    phone: req.body.phone || req.user.phone,
    website: req.body.website || req.user.company?.website,
    category: req.body.category || req.user.company?.category || 'Technology',
    description: req.body.description || req.user.company?.description || '',
    products: req.body.products?.length ? req.body.products : req.user.company?.products || [],
    documents: req.body.documents || [],
    boothPreference: req.body.boothPreference || { size: 'medium', hall: 'Main Hall' },
    requestedBooth: req.body.requestedBooth || null,
    status: 'pending',
  });

  if (req.body.requestedBooth) {
    const booth = await Booth.findOne({ _id: req.body.requestedBooth, expo: expo._id });
    if (!booth) throw ApiError.notFound('Selected booth does not belong to this expo');
    if (!['available', 'pending'].includes(booth.status)) {
      throw ApiError.conflict('That booth is no longer available');
    }
    if (booth.status === 'pending' && String(booth.reservedBy) !== String(req.user._id)) {
      throw ApiError.conflict('That booth is on hold for another exhibitor');
    }
    booth.status = 'pending';
    booth.reservedBy = req.user._id;
    booth.application = application._id;
    await booth.save();
    application.requestedBooth = booth._id;
    await application.save();
    emitToExpo(expo._id, 'booth:updated', { expoId: String(expo._id), booth });
  }

  await notify(expo.organizer, {
    type: 'info',
    title: 'New exhibitor application',
    message: `${application.companyName} applied to ${expo.title}.`,
    link: `/app/admin/expos/${expo._id}`,
  });
  emitToUser(req.user._id, 'application:updated', {
    applicationId: String(application._id),
    status: 'pending',
  });

  const populated = await Application.findById(application._id)
    .populate('expo', 'title slug startDate endDate status')
    .populate('requestedBooth', 'code hall size status');

  res.status(201).json({
    success: true,
    message: 'Application submitted. The organizer will review it shortly.',
    data: { application: populated },
  });
});

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ exhibitor: req.user._id })
    .populate('expo', 'title slug startDate endDate status venue coverImage theme')
    .populate('booth', 'code hall size status')
    .populate('requestedBooth', 'code hall size status')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: { applications } });
});

export const listApplications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { limit: 12 });

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.expo && mongoose.Types.ObjectId.isValid(req.query.expo)) {
    filter.expo = req.query.expo;
  }

  if (req.user.role === 'organizer') {
    const expoIds = await Expo.find({ organizer: req.user._id }).distinct('_id');
    filter.expo = filter.expo
      ? { $in: expoIds.filter((id) => String(id) === String(filter.expo)) }
      : { $in: expoIds };
  }

  if (req.query.q) {
    filter.$or = [
      { companyName: new RegExp(escapeRegex(req.query.q), 'i') },
      { category: new RegExp(escapeRegex(req.query.q), 'i') },
    ];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .populate('exhibitor', 'name email avatar company')
      .populate('expo', 'title slug startDate endDate')
      .populate('booth', 'code hall size status')
      .populate('requestedBooth', 'code hall size status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Application.countDocuments(filter),
  ]);

  res.json({ success: true, data: paginated(items, total, { page, limit }) });
});

export const reviewApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate(
    'expo',
    'organizer title slug',
  );
  if (!application) throw ApiError.notFound('Application not found');

  if (
    req.user.role !== 'admin' &&
    String(application.expo.organizer) !== String(req.user._id)
  ) {
    throw ApiError.forbidden('You can only review applications for your own expos');
  }

  const { status, reviewNote } = req.body;
  const boothId = req.body.booth || application.requestedBooth;
  let assignedBooth = null;

  if (status === 'approved' && boothId) {
    const booth = await Booth.findOne({ _id: boothId, expo: application.expo._id });
    if (!booth) throw ApiError.notFound('Selected booth was not found');

    const heldBySame = String(booth.reservedBy) === String(application.exhibitor);
    const freeToUse =
      booth.status === 'available' ||
      (booth.status === 'pending' && heldBySame) ||
      (booth.status === 'allocated' && String(booth.exhibitor) === String(application.exhibitor));

    if (!freeToUse) throw ApiError.conflict(`Booth ${booth.code} is no longer available`);

    // If the requested booth changed, release the previous hold.
    if (
      application.requestedBooth &&
      String(application.requestedBooth) !== String(booth._id)
    ) {
      await releasePendingBooth(application.requestedBooth, application.exhibitor);
    }

    booth.status = 'allocated';
    booth.exhibitor = application.exhibitor;
    booth.application = application._id;
    booth.reservedBy = null;
    if (!booth.products?.length && application.products?.length) {
      booth.products = application.products;
    }
    await booth.save();
    assignedBooth = booth;
    application.booth = booth._id;
    application.requestedBooth = booth._id;
  }

  if (status === 'rejected') {
    await releasePendingBooth(application.requestedBooth, application.exhibitor);
    application.booth = null;
  }

  application.status = status;
  application.reviewNote = reviewNote || '';
  application.reviewedBy = req.user._id;
  application.reviewedAt = new Date();
  await application.save();

  const statusCopy = {
    approved: 'approved! Your booth assignment is confirmed.',
    rejected: 'not approved for this expo.',
    pending: 'moved back to pending review.',
  }[status];
  await notify(application.exhibitor, {
    type: status === 'approved' ? 'success' : status === 'rejected' ? 'warning' : 'info',
    title: `Application ${status}`,
    message: `Your application for ${application.expo.title} was ${statusCopy}${
      reviewNote ? ` Note: ${reviewNote}` : ''
    }`,
    link: '/app/exhibitor/applications',
  });

  emitToUser(application.exhibitor, 'application:updated', {
    applicationId: String(application._id),
    status,
    booth: assignedBooth ? { code: assignedBooth.code, hall: assignedBooth.hall } : null,
  });
  emitToExpo(application.expo._id, 'application:updated', {
    expoId: String(application.expo._id),
    applicationId: String(application._id),
    status,
  });
  if (assignedBooth) {
    emitToExpo(application.expo._id, 'booth:updated', {
      expoId: String(application.expo._id),
      booth: assignedBooth,
    });
  }

  const populated = await Application.findById(application._id)
    .populate('exhibitor', 'name email avatar company')
    .populate('expo', 'title slug')
    .populate('booth', 'code hall size status')
    .populate('requestedBooth', 'code hall size status');

  res.json({
    success: true,
    message: `Application ${status}`,
    data: { application: populated },
  });
});

export const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    exhibitor: req.user._id,
  });
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status === 'approved') {
    throw ApiError.badRequest('Approved applications cannot be withdrawn. Contact the organizer.');
  }

  await releasePendingBooth(application.requestedBooth, req.user._id);
  application.status = 'withdrawn';
  application.requestedBooth = null;
  await application.save();

  res.json({ success: true, message: 'Application withdrawn', data: { application } });
});
