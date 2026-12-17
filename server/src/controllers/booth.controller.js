import mongoose from 'mongoose';
import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import Application from '../models/Application.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { emitToExpo, emitToUser, notify } from '../services/realtime.service.js';

const assertExpoManager = (expo, user) => {
  if (user.role === 'admin') return;
  if (String(expo.organizer?._id || expo.organizer) !== String(user._id)) {
    throw ApiError.forbidden('You can only manage booths for your own expos');
  }
};

async function getManagedBooth(id, user) {
  const booth = await Booth.findById(id).populate('expo', 'organizer title slug startDate endDate');
  if (!booth) throw ApiError.notFound('Booth not found');
  assertExpoManager(booth.expo, user);
  return booth;
}

export const listBooths = asyncHandler(async (req, res) => {
  const { expoId } = req.params;
  const query = mongoose.Types.ObjectId.isValid(expoId) ? { _id: expoId } : { slug: expoId };
  const expo = await Expo.findOne(query).select('_id status organizer');
  if (!expo) throw ApiError.notFound('Expo not found');

  const filter = { expo: expo._id };
  if (req.query.hall) filter.hall = req.query.hall;
  if (req.query.size) filter.size = req.query.size;
  if (req.query.status) filter.status = req.query.status;

  const booths = await Booth.find(filter)
    .populate('exhibitor', 'name avatar company.name company.logo')
    .sort({ code: 1 })
    .lean();

  const halls = await Booth.distinct('hall', { expo: expo._id });
  res.json({ success: true, data: { booths, halls } });
});

export const createBooth = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.expoId);
  if (!expo) throw ApiError.notFound('Expo not found');
  assertExpoManager(expo, req.user);

  const booth = await Booth.create({ ...req.body, expo: expo._id });
  emitToExpo(expo._id, 'booth:updated', { expoId: String(expo._id), booth });

  res.status(201).json({ success: true, message: 'Booth created', data: { booth } });
});

export const bulkCreateBooths = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.expoId);
  if (!expo) throw ApiError.notFound('Expo not found');
  assertExpoManager(expo, req.user);

  const booths = (req.body.booths || []).map((booth) => ({ ...booth, expo: expo._id }));
  const created = await Booth.insertMany(booths, { ordered: false });
  emitToExpo(expo._id, 'booth:updated', { expoId: String(expo._id), bulk: true });

  res.status(201).json({
    success: true,
    message: `${created.length} booths created`,
    data: { booths: created },
  });
});

export const updateBooth = asyncHandler(async (req, res) => {
  const booth = await getManagedBooth(req.params.id, req.user);
  const payload = { ...req.body };

  if (payload.status === 'available') {
    payload.exhibitor = null;
    payload.application = null;
    payload.reservedBy = null;
  }
  if (payload.exhibitor && !payload.status) payload.status = 'allocated';

  Object.assign(booth, payload);
  await booth.save();

  emitToExpo(booth.expo._id, 'booth:updated', {
    expoId: String(booth.expo._id),
    booth,
  });

  res.json({ success: true, message: 'Booth updated', data: { booth } });
});

export const deleteBooth = asyncHandler(async (req, res) => {
  const booth = await getManagedBooth(req.params.id, req.user);
  const expoId = String(booth.expo._id);

  if (booth.application) {
    await Application.updateOne(
      { _id: booth.application },
      { $set: { booth: null, requestedBooth: null } },
    );
  }

  await booth.deleteOne();
  emitToExpo(expoId, 'booth:updated', { expoId, deletedBoothId: req.params.id });

  res.json({ success: true, message: 'Booth deleted' });
});

export const reserveBooth = asyncHandler(async (req, res) => {
  if (req.user.role !== 'exhibitor') {
    throw ApiError.forbidden('Only exhibitors can reserve booths');
  }

  const booth = await Booth.findById(req.params.id).populate('expo', 'organizer title slug');
  if (!booth) throw ApiError.notFound('Booth not found');
  if (!['available', 'pending'].includes(booth.status)) {
    throw ApiError.conflict('This booth is no longer available');
  }
  if (booth.status === 'pending' && String(booth.reservedBy) !== String(req.user._id)) {
    throw ApiError.conflict('Another exhibitor is currently holding this booth');
  }

  const application = await Application.findOne({
    expo: booth.expo._id,
    exhibitor: req.user._id,
    status: { $in: ['pending', 'approved'] },
  }).sort({ createdAt: -1 });

  if (!application) {
    throw ApiError.badRequest('Apply to this expo before reserving a booth');
  }
  if (application.booth) {
    throw ApiError.conflict('You already have a booth assigned for this expo');
  }

  booth.status = 'pending';
  booth.reservedBy = req.user._id;
  booth.application = application._id;
  await booth.save();

  application.requestedBooth = booth._id;
  await application.save();

  emitToExpo(booth.expo._id, 'booth:updated', {
    expoId: String(booth.expo._id),
    booth,
  });
  emitToUser(req.user._id, 'application:updated', {
    applicationId: String(application._id),
    status: application.status,
  });

  if (booth.expo.organizer) {
    await notify(booth.expo.organizer, {
      type: 'info',
      title: 'Booth reservation requested',
      message: `${req.user.name} reserved booth ${booth.code} for ${booth.expo.title}.`,
      link: `/app/admin/expos/${booth.expo._id}`,
    });
  }

  res.json({ success: true, message: `Booth ${booth.code} reserved`, data: { booth } });
});

export const releaseBooth = asyncHandler(async (req, res) => {
  const booth = await Booth.findById(req.params.id);
  if (!booth) throw ApiError.notFound('Booth not found');

  if (String(booth.reservedBy) !== String(req.user._id) || booth.status !== 'pending') {
    throw ApiError.forbidden('You do not hold this reservation');
  }

  const applicationId = booth.application;
  booth.status = 'available';
  booth.reservedBy = null;
  booth.application = null;
  await booth.save();

  if (applicationId) {
    await Application.updateOne(
      { _id: applicationId, exhibitor: req.user._id },
      { $set: { requestedBooth: null } },
    );
  }

  emitToExpo(booth.expo, 'booth:updated', { expoId: String(booth.expo), booth });
  res.json({ success: true, message: `Booth ${booth.code} released`, data: { booth } });
});

export const updateBoothDetails = asyncHandler(async (req, res) => {
  const booth = await Booth.findById(req.params.id).populate('expo', 'title slug');
  if (!booth) throw ApiError.notFound('Booth not found');
  if (String(booth.exhibitor) !== String(req.user._id)) {
    throw ApiError.forbidden('This booth is not assigned to you');
  }

  const allowed = ['description', 'products', 'staff'];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) booth[key] = req.body[key];
  });
  await booth.save();

  emitToExpo(booth.expo._id, 'booth:updated', {
    expoId: String(booth.expo._id),
    booth,
  });

  res.json({ success: true, message: 'Booth details updated', data: { booth } });
});

export const myBooths = asyncHandler(async (req, res) => {
  const booths = await Booth.find({
    $or: [{ exhibitor: req.user._id }, { reservedBy: req.user._id }],
  })
    .populate('expo', 'title slug startDate endDate status venue')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: { booths } });
});

export const trackBoothView = asyncHandler(async (req, res) => {
  const booth = await Booth.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true, select: '_id views' },
  );
  if (!booth) throw ApiError.notFound('Booth not found');
  res.json({ success: true, data: { views: booth.views } });
});
