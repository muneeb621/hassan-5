import { Router } from 'express';
import {
  createApplication,
  listApplications,
  myApplications,
  reviewApplication,
  withdrawApplication,
} from '../controllers/application.controller.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  reviewApplicationSchema,
} from '../validators/application.validator.js';

const router = Router();
const managers = allowRoles('admin', 'organizer');

router.post('/', protect, allowRoles('exhibitor'), validate(createApplicationSchema), createApplication);
router.get('/mine', protect, allowRoles('exhibitor'), myApplications);
router.get('/', protect, managers, listApplications);
router.patch('/:id/review', protect, managers, validate(reviewApplicationSchema), reviewApplication);
router.patch('/:id/withdraw', protect, allowRoles('exhibitor'), withdrawApplication);

export default router;
