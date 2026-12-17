import { Router } from 'express';
import {
  getMessages,
  listConversations,
  sendMessage,
  startConversation,
} from '../controllers/conversation.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  sendMessageSchema,
  startConversationSchema,
} from '../validators/social.validator.js';

const router = Router();

router.get('/', protect, listConversations);
router.post('/', protect, validate(startConversationSchema), startConversation);
router.get('/:id/messages', protect, getMessages);
router.post('/:id/messages', protect, validate(sendMessageSchema), sendMessage);

export default router;
