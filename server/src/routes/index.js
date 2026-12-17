import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import expoRoutes from './expo.routes.js';
import boothRoutes from './booth.routes.js';
import applicationRoutes from './application.routes.js';
import sessionRoutes from './session.routes.js';
import registrationRoutes from './registration.routes.js';
import conversationRoutes from './conversation.routes.js';
import notificationRoutes from './notification.routes.js';
import feedbackRoutes from './feedback.routes.js';
import analyticsRoutes from './analytics.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/expos', expoRoutes);
router.use('/booths', boothRoutes);
router.use('/applications', applicationRoutes);
router.use('/sessions', sessionRoutes);
router.use('/registrations', registrationRoutes);
router.use('/conversations', conversationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/uploads', uploadRoutes);

export default router;
