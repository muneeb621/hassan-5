import mongoose from 'mongoose';
import Session from '../models/Session.js';
import Expo from '../models/Expo.js';
import SessionRegistration from '../models/SessionRegistration.js';
import EventRegistration from '../models/EventRegistration.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { emitToExpo, notify } from '../services/realtime.service.js';

const assertExpoManager = (expo, user) => {
  if (user.role === 'admin') return;
  if (String(expo.organizer) !== String(user._id)) {
    throw ApiError.forbidden('You can only manage sessions for your own expos');
  }
};

async function resolveExpo(value) {
  const query = mongoose.Types.ObjectId.isValid(value) ? { _id: value } : { slug: value };
  const expo = await Expo.findOne(query).select('_id organizer title status');
  if (!expo) throw ApiError.notFound('Expo not found');
  return expo;
}

export const listSessions = asyncHandler(async (req, res) => {
  const expo = await resolveExpo(req.params.expoId);
  const filter = { expo: expo._id };
  if (req.query.track) filter.track = req.query.track;
  if (req.query.status) filter.status = req.query.status;

  const sessions = await Session.find(filter).sort({ startTime: 1 }).lean();
  const userId = req.user?._id ? String(req.user._id) : null;

  const items = sessions.map((session) => {
    const { attendees, bookmarks, ...rest } = session;
    return {
      ...rest,
      registrationCount: attendees.length,
      isRegistered: userId ? attendees.some((id) => String(id) === userId) : false,
      isBookmarked: userId ? bookmarks.some((id) => String(id) === userId) : false,
    };
  });

  const tracks = await Session.distinct('track', { expo: expo._id });
  res.json({ success: true, data: { sessions: items, tracks } });
});

export const createSession = asyncHandler(async (req, res) => {
  const expo = await resolveExpo(req.body.expo);
  assertExpoManager(expo, req.user);

  if (new Date(req.body.endTime) <= new Date(req.body.startTime)) {
    throw ApiError.badRequest('Session end time must be after the start time');
  }

  const session = await Session.create({ ...req.body, expo: expo._id });
  emitToExpo(expo._id, 'schedule:updated', { expoId: String(expo._id), session });

  res.status(201).json({ success: true, message: 'Session created', data: { session } });
});

export const updateSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) throw ApiError.notFound('Session not found');

  const expo = await resolveExpo(session.expo);
  assertExpoManager(expo, req.user);

  const startTime = req.body.startTime || session.startTime;
  const endTime = req.body.endTime || session.endTime;
  if (new Date(endTime) <= new Date(startTime)) {
    throw ApiError.badRequest('Session end time must be after the start time');
  }

  Object.assign(session, req.body);
  await session.save();
  emitToExpo(session.expo, 'schedule:updated', {
    expoId: String(session.expo),
    session,
  });

  res.json({ success: true, message: 'Session updated', data: { session } });
});

export const deleteSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) throw ApiError.notFound('Session not found');

  const expo = await resolveExpo(session.expo);
  assertExpoManager(expo, req.user);

  await SessionRegistration.deleteMany({ session: session._id });
  await session.deleteOne();
  emitToExpo(session.expo, 'schedule:updated', {
    expoId: String(session.expo),
    deletedSessionId: String(session._id),
  });

  res.json({ success: true, message: 'Session deleted' });
});

export const registerForSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id).populate('expo', 'title slug');
  if (!session) throw ApiError.notFound('Session not found');
  if (['cancelled', 'completed'].includes(session.status)) {
    throw ApiError.badRequest('Registration is closed for this session');
  }
  if (session.attendees.length >= session.capacity) {
    throw ApiError.conflict('This session is at full capacity');
  }

  const existing = await SessionRegistration.findOne({
    session: session._id,
    attendee: req.user._id,
  });
  if (existing && existing.status !== 'cancelled') {
    throw ApiError.conflict('You are already registered for this session');
  }

  if (existing) {
    existing.status = 'registered';
    await existing.save();
  } else {
    await SessionRegistration.create({ session: session._id, attendee: req.user._id });
  }

  await Session.updateOne({ _id: session._id }, { $addToSet: { attendees: req.user._id } });

  await notify(req.user._id, {
    type: 'success',
    title: 'Session confirmed',
    message: `You are registered for “${session.title}” at ${session.expo.title}.`,
    link: '/app/agenda',
    meta: { sessionId: String(session._id) },
  });
  emitToExpo(session.expo._id, 'session:registration', {
    sessionId: String(session._id),
    delta: 1,
  });

  res.json({ success: true, message: 'Seat confirmed', data: { sessionId: session._id } });
});

export const unregisterFromSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) throw ApiError.notFound('Session not found');

  const result = await SessionRegistration.deleteOne({
    session: session._id,
    attendee: req.user._id,
  });
  if (result.deletedCount === 0) throw ApiError.badRequest('You are not registered for this session');

  await Session.updateOne({ _id: session._id }, { $pull: { attendees: req.user._id } });
  emitToExpo(session.expo, 'session:registration', {
    sessionId: String(session._id),
    delta: -1,
  });

  res.json({ success: true, message: 'Registration cancelled' });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id).populate('expo', 'title slug');
  if (!session) throw ApiError.notFound('Session not found');

  const already = session.bookmarks.some((id) => String(id) === String(req.user._id));
  if (already) {
    await Session.updateOne({ _id: session._id }, { $pull: { bookmarks: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $pull: { savedSessions: session._id } });
  } else {
    await Session.updateOne({ _id: session._id }, { $addToSet: { bookmarks: req.user._id } });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { savedSessions: session._id } });
    await notify(req.user._id, {
      type: 'info',
      title: 'Session bookmarked',
      message: `We saved “${session.title}” to your agenda and will remind you before it starts.`,
      link: '/app/agenda',
      meta: { sessionId: String(session._id) },
    });
  }

  res.json({
    success: true,
    message: already ? 'Bookmark removed' : 'Session bookmarked',
    data: { bookmarked: !already },
  });
});

export const myAgenda = asyncHandler(async (req, res) => {
  const [tickets, sessionRegs, bookmarks] = await Promise.all([
    EventRegistration.find({ attendee: req.user._id, status: { $ne: 'cancelled' } })
      .populate('expo', 'title slug startDate endDate status venue coverImage theme')
      .sort({ createdAt: -1 })
      .lean(),
    SessionRegistration.find({ attendee: req.user._id, status: { $ne: 'cancelled' } })
      .populate({
        path: 'session',
        populate: { path: 'expo', select: 'title slug startDate endDate status' },
      })
      .sort({ createdAt: -1 })
      .lean(),
    Session.find({ bookmarks: req.user._id })
      .populate('expo', 'title slug startDate endDate status')
      .sort({ startTime: 1 })
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      tickets,
      sessions: sessionRegs.filter((entry) => entry.session).map((entry) => entry.session),
      bookmarks,
    },
  });
});
