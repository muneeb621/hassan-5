import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createResetToken,
  hashResetToken,
  signToken,
} from '../utils/token.js';
import { notify } from '../services/realtime.service.js';
import { env } from '../config/env.js';

const authPayload = (user) => ({
  token: signToken(user),
  user: user.toSafeJSON(),
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName, consent } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = new User({
    name,
    email,
    password,
    role: role || 'attendee',
    consentAt: consent ? new Date() : undefined,
    company: companyName ? { name: companyName } : undefined,
  });

  await user.save();

  await notify(user._id, {
    type: 'success',
    title: `Welcome to EventSphere, ${user.name.split(' ')[0]}!`,
    message:
      user.role === 'exhibitor'
        ? 'Complete your company profile, then apply to an expo to reserve a booth.'
        : 'Explore expos, build your agenda and connect with exhibitors.',
    link: '/app/dashboard',
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: authPayload(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw ApiError.unauthorized('Invalid email or password');
  if (user.status === 'suspended') {
    throw ApiError.forbidden('This account has been suspended. Please contact support.');
  }

  const matches = await user.comparePassword(password);
  if (!matches) throw ApiError.unauthorized('Invalid email or password');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: `Welcome back, ${user.name.split(' ')[0]}`,
    data: authPayload(user),
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeJSON() } });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  // Always answer the same way so accounts cannot be enumerated.
  const generic = {
    success: true,
    message: 'If that email exists, a password reset link has been sent.',
  };

  if (!user) return res.json(generic);

  const { raw, hashed } = createResetToken();
  user.resetPasswordToken = hashed;
  user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrls[0]}/reset-password/${raw}`;
  console.log(`[auth] password reset link for ${user.email}: ${resetUrl}`);

  res.json({
    ...generic,
    // Exposed only in development so the flow is demonstrable without an SMTP server.
    ...(env.isProd ? {} : { devResetUrl: resetUrl }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = hashResetToken(req.params.token);

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) throw ApiError.badRequest('This reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  await notify(user._id, {
    type: 'success',
    title: 'Password updated',
    message: 'Your password was changed successfully. If this was not you, contact support.',
    link: '/app/settings',
  });

  res.json({
    success: true,
    message: 'Password reset successfully. You can now sign in.',
    data: authPayload(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const matches = await user.comparePassword(req.body.currentPassword);
  if (!matches) throw ApiError.badRequest('Your current password is incorrect');

  user.password = req.body.newPassword;
  await user.save();

  await notify(user._id, {
    type: 'info',
    title: 'Password changed',
    message: 'Your account password was updated.',
  });

  res.json({ success: true, message: 'Password updated successfully' });
});
