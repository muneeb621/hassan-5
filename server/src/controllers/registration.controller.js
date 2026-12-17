import mongoose from 'mongoose';
import Expo from '../models/Expo.js';
import EventRegistration from '../models/EventRegistration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination, paginated } from '../utils/helpers.js';
import { notify } from '../services/realtime.service.js';

export const registerForExpo = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.body.expo);
  if (!expo) throw ApiError.notFound('Expo not found');
  if (!['published', 'live'].includes(expo.status)) {
    throw ApiError.badRequest('Registration is not open for this expo');
  }

  const existing = await EventRegistration.findOne({
    expo: expo._id,
    attendee: req.user._id,
  });
  if (existing) throw ApiError.conflict('You already have a ticket for this expo');

  const registration = await EventRegistration.create({
    expo: expo._id,
    attendee: req.user._id,
    ticketType: req.body.ticketType || (req.user.role === 'exhibitor' ? 'exhibitor' : 'general'),
  });

  await notify(req.user._id, {
    type: 'success',
    title: 'Ticket confirmed',
    message: `You are going to ${expo.title}. Your ticket reference is ${registration.reference}.`,
    link: '/app/agenda',
    meta: { expoId: String(expo._id) },
  });

  const populated = await registration.populate(
    'expo',
    'title slug startDate endDate status venue coverImage theme',
  );

  res.status(201).json({
    success: true,
    message: 'Registration confirmed',
    data: { registration: populated },
  });
});

export const myTickets = asyncHandler(async (req, res) => {
  const tickets = await EventRegistration.find({
    attendee: req.user._id,
    status: { $ne: 'cancelled' },
  })
    .populate('expo', 'title slug startDate endDate status venue coverImage theme')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: { tickets } });
});

export const cancelRegistration = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.notFound('Ticket not found');
  }
  const registration = await EventRegistration.findOne({
    _id: req.params.id,
    attendee: req.user._id,
  });
  if (!registration) throw ApiError.notFound('Ticket not found');

  await registration.deleteOne();
  res.json({ success: true, message: 'Ticket cancelled' });
});

export const expoRegistrations = asyncHandler(async (req, res) => {
  const expo = await Expo.findById(req.params.expoId);
  if (!expo) throw ApiError.notFound('Expo not found');
  if (req.user.role !== 'admin' && String(expo.organizer) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only view registrations for your own expos');
  }

  const { page, limit, skip } = getPagination(req.query, { limit: 15 });
  const filter = { expo: expo._id };
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    EventRegistration.find(filter)
      .populate('attendee', 'name email avatar role company.name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EventRegistration.countDocuments(filter),
  ]);

  res.json({ success: true, data: paginated(items, total, { page, limit }) });
});
