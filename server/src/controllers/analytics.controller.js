import mongoose from 'mongoose';
import User from '../models/User.js';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Application from '../models/Application.js';
import Session from '../models/Session.js';
import EventRegistration from '../models/EventRegistration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const buildTrend = (days, registrationRows, applicationRows) => {
  const registrationMap = Object.fromEntries(registrationRows.map((row) => [row._id, row.count]));
  const applicationMap = Object.fromEntries(applicationRows.map((row) => [row._id, row.count]));
  const trend = [];

  for (let index = days - 1; index >= 0; index -= 1) {
    const date = startOfDay(new Date());
    date.setDate(date.getDate() - index);
    const key = date.toISOString().slice(0, 10);
    trend.push({
      date: key,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      registrations: registrationMap[key] || 0,
      applications: applicationMap[key] || 0,
    });
  }
  return trend;
};

const capitalize = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);

async function scopeFor(user) {
  if (user.role === 'admin') return { expoIds: null, expoMatch: {} };
  const expoIds = await Expo.find({ organizer: user._id }).distinct('_id');
  return { expoIds, expoMatch: { _id: { $in: expoIds } } };
}

export const overview = asyncHandler(async (req, res) => {
  const { expoIds, expoMatch } = await scopeFor(req.user);
  const expoRefMatch = expoIds ? { expo: { $in: expoIds } } : {};
  const now = new Date();
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - 13);

  const [
    roleRows,
    exposTotal,
    liveExpos,
    upcomingExpos,
    registrationTotal,
    sessionTotal,
    boothRows,
    applicationRows,
    boothFinancials,
    regTrendRows,
    appTrendRows,
    topSessions,
    topExhibitors,
    expoList,
  ] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Expo.countDocuments(expoMatch),
    Expo.countDocuments({ ...expoMatch, status: 'live' }),
    Expo.countDocuments({ ...expoMatch, status: { $in: ['published', 'live'] }, startDate: { $gte: now } }),
    EventRegistration.countDocuments({ ...expoRefMatch, status: { $ne: 'cancelled' } }),
    Session.countDocuments(expoRefMatch),
    Booth.aggregate([
      { $match: expoRefMatch },
      { $group: { _id: '$status', count: { $sum: 1 }, views: { $sum: '$views' } } },
    ]),
    Application.aggregate([
      { $match: expoRefMatch },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Booth.aggregate([
      { $match: { ...expoRefMatch, status: 'allocated' } },
      { $group: { _id: null, revenue: { $sum: '$price' }, views: { $sum: '$views' } } },
    ]),
    EventRegistration.aggregate([
      { $match: { ...expoRefMatch, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { ...expoRefMatch, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    Session.aggregate([
      { $match: expoRefMatch },
      { $addFields: { registrationCount: { $size: '$attendees' } } },
      { $sort: { registrationCount: -1, startTime: 1 } },
      { $limit: 6 },
      { $lookup: { from: 'expos', localField: 'expo', foreignField: '_id', as: 'expoDoc' } },
      { $unwind: { path: '$expoDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          title: 1,
          track: 1,
          capacity: 1,
          registrationCount: 1,
          startTime: 1,
          expoTitle: '$expoDoc.title',
          expoSlug: '$expoDoc.slug',
        },
      },
    ]),
    Booth.aggregate([
      { $match: { ...expoRefMatch, status: 'allocated', exhibitor: { $ne: null } } },
      { $group: { _id: '$exhibitor', views: { $sum: '$views' }, booths: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 6 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      {
        $project: {
          _id: 1,
          name: '$user.name',
          avatar: '$user.avatar',
          company: '$user.company.name',
          category: '$user.company.category',
          views: 1,
          booths: 1,
        },
      },
    ]),
    Expo.find(expoMatch).sort({ startDate: -1 }).limit(8).lean(),
  ]);

  const roles = Object.fromEntries(roleRows.map((row) => [row._id, row.count]));
  const boothStatusMap = Object.fromEntries(boothRows.map((row) => [row._id, row.count]));
  const appsByStatus = Object.fromEntries(applicationRows.map((row) => [row._id, row.count]));

  const totalBooths = boothRows.reduce((sum, row) => sum + row.count, 0);
  const allocated = boothStatusMap.allocated || 0;
  const totalViews = boothRows.reduce((sum, row) => sum + row.views, 0);

  const listIds = expoList.map((expo) => expo._id);
  const [expoBoothStats, expoRegistrationStats] =
    listIds.length > 0
      ? await Promise.all([
          Booth.aggregate([
            { $match: { expo: { $in: listIds } } },
            {
              $group: {
                _id: '$expo',
                total: { $sum: 1 },
                allocated: { $sum: { $cond: [{ $eq: ['$status', 'allocated'] }, 1, 0] } },
                revenue: {
                  $sum: { $cond: [{ $eq: ['$status', 'allocated'] }, '$price', 0] },
                },
              },
            },
          ]),
          EventRegistration.aggregate([
            { $match: { expo: { $in: listIds }, status: { $ne: 'cancelled' } } },
            { $group: { _id: '$expo', count: { $sum: 1 } } },
          ]),
        ])
      : [[], []];

  const expoBoothMap = Object.fromEntries(expoBoothStats.map((row) => [String(row._id), row]));
  const expoRegMap = Object.fromEntries(expoRegistrationStats.map((row) => [String(row._id), row.count]));

  const expoPerformance = expoList.map((expo) => {
    const stats = expoBoothMap[String(expo._id)] || { total: 0, allocated: 0, revenue: 0 };
    return {
      _id: expo._id,
      title: expo.title,
      slug: expo.slug,
      status: expo.status,
      startDate: expo.startDate,
      endDate: expo.endDate,
      coverImage: expo.coverImage,
      registrations: expoRegMap[String(expo._id)] || 0,
      booths: stats.total,
      allocatedBooths: stats.allocated,
      revenue: stats.revenue,
      occupancy: stats.total ? Math.round((stats.allocated / stats.total) * 100) : 0,
    };
  });

  const recentApplications = await Application.find(expoRefMatch)
    .populate('exhibitor', 'name avatar company.name')
    .populate('expo', 'title slug')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  res.json({
    success: true,
    data: {
      totals: {
        users: roleRows.reduce((sum, row) => sum + row.count, 0),
        attendees: roles.attendee || 0,
        exhibitors: roles.exhibitor || 0,
        organizers: roles.organizer || 0,
        admins: roles.admin || 0,
        expos: exposTotal,
        liveExpos,
        upcomingExpos,
        registrations: registrationTotal,
        sessions: sessionTotal,
        booths: totalBooths,
        allocatedBooths: allocated,
        availableBooths: boothStatusMap.available || 0,
        pendingBooths: boothStatusMap.pending || 0,
        occupancyRate: totalBooths ? Math.round((allocated / totalBooths) * 100) : 0,
        pendingApplications: appsByStatus.pending || 0,
        approvedApplications: appsByStatus.approved || 0,
        rejectedApplications: appsByStatus.rejected || 0,
        boothRevenue: boothFinancials[0]?.revenue || 0,
        avgBoothViews: totalBooths ? Math.round(totalViews / totalBooths) : 0,
      },
      boothStatus: boothRows.map((row) => ({
        name: capitalize(row._id),
        value: row.count,
        key: row._id,
      })),
      applicationsByStatus: applicationRows.map((row) => ({
        name: capitalize(row._id),
        value: row.count,
        key: row._id,
      })),
      registrationsTrend: buildTrend(14, regTrendRows, appTrendRows),
      topSessions,
      topExhibitors,
      expoPerformance,
      recentApplications,
    },
  });
});

export const expoAnalytics = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.expoId)) {
    throw ApiError.notFound('Expo not found');
  }

  const expo = await Expo.findById(req.params.expoId).populate('organizer', 'name avatar');
  if (!expo) throw ApiError.notFound('Expo not found');
  if (req.user.role !== 'admin' && String(expo.organizer?._id) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only view analytics for your own expos');
  }

  const since = startOfDay(new Date());
  since.setDate(since.getDate() - 13);

  const [registrationTotal, boothRows, applicationRows, sessions, regTrendRows, topBooths] =
    await Promise.all([
      EventRegistration.countDocuments({ expo: expo._id, status: { $ne: 'cancelled' } }),
      Booth.aggregate([
        { $match: { expo: expo._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { expo: expo._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Session.find({ expo: expo._id }).sort({ startTime: 1 }).lean(),
      EventRegistration.aggregate([
        { $match: { expo: expo._id, createdAt: { $gte: since } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      ]),
      Booth.find({ expo: expo._id })
        .populate('exhibitor', 'name avatar company.name')
        .sort({ views: -1 })
        .limit(8)
        .select('code hall size status price views exhibitor')
        .lean(),
    ]);

  const boothStatusMap = Object.fromEntries(boothRows.map((row) => [row._id, row.count]));
  const totalBooths = boothRows.reduce((sum, row) => sum + row.count, 0);
  const allocated = boothStatusMap.allocated || 0;
  const revenue = await Booth.aggregate([
    { $match: { expo: expo._id, status: 'allocated' } },
    { $group: { _id: null, total: { $sum: '$price' } } },
  ]);

  const applicationsByStatus = applicationRows.map((row) => ({
    name: capitalize(row._id),
    value: row.count,
    key: row._id,
  }));

  res.json({
    success: true,
    data: {
      expo,
      stats: {
        registrations: registrationTotal,
        sessions: sessions.length,
        sessionRegistrations: sessions.reduce((sum, item) => sum + item.attendees.length, 0),
        booths: totalBooths,
        allocatedBooths: allocated,
        availableBooths: boothStatusMap.available || 0,
        pendingBooths: boothStatusMap.pending || 0,
        occupancyRate: totalBooths ? Math.round((allocated / totalBooths) * 100) : 0,
        revenue: revenue[0]?.total || 0,
        views: expo.views,
      },
      boothStatus: boothRows.map((row) => ({
        name: capitalize(row._id),
        value: row.count,
        key: row._id,
      })),
      applicationsByStatus,
      sessions: sessions.map((item) => ({
        _id: item._id,
        title: item.title,
        track: item.track,
        startTime: item.startTime,
        endTime: item.endTime,
        capacity: item.capacity,
        registrationCount: item.attendees.length,
      })),
      registrationsTrend: buildTrend(14, regTrendRows, []),
      topBooths,
    },
  });
});
