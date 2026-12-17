import { Router } from 'express';
import {
  createFeedback,
  listFeedback,
  myFeedback,
  updateFeedback,
} from '../controllers/feedback.controller.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { feedbackSchema, feedbackStatusSchema } from '../validators/social.validator.js';

const router = Router();

router.post('/', protect, validate(feedbackSchema), createFeedback);
router.get('/mine', protect, myFeedback);
router.get('/', protect, allowRoles('admin', 'organizer'), listFeedback);
router.patch('/:id', protect, allowRoles('admin', 'organizer'), validate(feedbackStatusSchema), updateFeedback);

export default router;
