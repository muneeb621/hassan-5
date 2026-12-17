import { Router } from 'express';
import {
  clearNotifications,
  listNotifications,
  markAllRead,
  markRead,
  unreadCount,
} from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, listNotifications);
router.get('/unread-count', protect, unreadCount);
router.patch('/read-all', protect, markAllRead);
router.delete('/', protect, clearNotifications);
router.patch('/:id/read', protect, markRead);

export default router;
