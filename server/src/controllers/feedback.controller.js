import Feedback from '../models/Feedback.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination, paginated } from '../utils/helpers.js';
import { notify } from '../services/realtime.service.js';

export const createFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.create({
    user: req.user._id,
    category: req.body.category || 'general',
    subject: req.body.subject,
    message: req.body.message,
    rating: req.body.rating ?? null,
  });

  await notify(req.user._id, {
    type: 'success',
    title: 'Thanks for your feedback',
    message: 'Our team has received your note and will follow up if needed.',
    link: '/app/support',
  });

  res.status(201).json({
    success: true,
    message: 'Feedback submitted',
    data: { feedback },
  });
});

export const myFeedback = asyncHandler(async (req, res) => {
  const items = await Feedback.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { feedback: items } });
});

export const listFeedback = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { limit: 15 });
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;

  const [items, total, openCount] = await Promise.all([
    Feedback.find(filter)
      .populate('user', 'name email avatar role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Feedback.countDocuments(filter),
    Feedback.countDocuments({ status: { $ne: 'resolved' } }),
  ]);

  res.json({ success: true, data: { ...paginated(items, total, { page, limit }), openCount } });
});

export const updateFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        ...(req.body.status ? { status: req.body.status } : {}),
        ...(req.body.adminNote !== undefined ? { adminNote: req.body.adminNote } : {}),
      },
    },
    { new: true },
  ).populate('user', 'name email avatar role');

  if (!feedback) {
    res.status(404).json({ success: false, message: 'Feedback not found' });
    return;
  }

  if (req.body.status) {
    await notify(feedback.user._id, {
      type: req.body.status === 'resolved' ? 'success' : 'info',
      title: 'Your feedback was updated',
      message: `“${feedback.subject}” is now ${req.body.status}.`,
      link: '/app/support',
    });
  }

  res.json({ success: true, message: 'Feedback updated', data: { feedback } });
});
