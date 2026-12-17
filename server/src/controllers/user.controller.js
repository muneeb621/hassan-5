import mongoose from 'mongoose';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Booth from '../models/Booth.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, getPagination, paginated } from '../utils/helpers.js';

const PUBLIC_USER_FIELDS =
  'name email role avatar title bio company interests createdAt';

export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { company, ...rest } = req.body;

  Object.assign(user, rest);
  if (company) {
    const currentCompany =
      typeof user.company?.toObject === 'function' ? user.company.toObject() : user.company || {};
    user.company = { ...currentCompany, ...company };
  }

  await user.save();
  res.json({ success: true, message: 'Profile updated', data: { user: user.toSafeJSON() } });
});

export const listExhibitors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { limit: 12 });
  const filter = { role: 'exhibitor', status: 'active' };

  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [
      { name: regex },
      { 'company.name': regex },
      { 'company.category': regex },
      { 'company.products': regex },
      { 'company.description': regex },
    ];
  }
  if (req.query.category) filter['company.category'] = req.query.category;

  const [items, total] = await Promise.all([
    User.find(filter)
      .select(PUBLIC_USER_FIELDS)
      .sort({ 'company.name': 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const ids = items.map((item) => item._id);
  const boothCounts = await Booth.aggregate([
    { $match: { exhibitor: { $in: ids }, status: 'allocated' } },
    { $group: { _id: '$exhibitor', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(boothCounts.map((row) => [String(row._id), row.count]));

  const enriched = items.map((item) => ({
    ...item,
    boothCount: countMap[String(item._id)] || 0,
  }));

  res.json({ success: true, data: paginated(enriched, total, { page, limit }) });
});

export const getPublicUser = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw ApiError.notFound('User not found');

  const user = await User.findById(req.params.id).select(PUBLIC_USER_FIELDS).lean();
  if (!user) throw ApiError.notFound('User not found');

  const data = { ...user };

  if (user.role === 'exhibitor') {
    const applications = await Application.find({
      exhibitor: user._id,
      status: 'approved',
    })
      .populate('expo', 'title slug startDate endDate status venue')
      .populate('booth', 'code hall size')
      .select('expo booth boothPreference category products')
      .lean();
    data.expos = applications;
    data.booths = applications.filter((app) => app.booth).map((app) => app.booth);
  }

  res.json({ success: true, data: { user: data } });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { limit: 15 });
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { 'company.name': regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: paginated(items, total, { page, limit }) });
});

export const updateUserByAdmin = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) throw ApiError.notFound('User not found');
  if (String(req.params.id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot change your own role or status');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');

  if (req.body.role) user.role = req.body.role;
  if (req.body.status) user.status = req.body.status;
  await user.save();

  res.json({ success: true, message: 'User updated', data: { user: user.toSafeJSON() } });
});
