import { Router } from 'express';
import {
  createExpo,
  deleteExpo,
  getExpoDetail,
  getExpoExhibitors,
  listExpos,
  myExpos,
  updateExpo,
  updateExpoStatus,
} from '../controllers/expo.controller.js';
import { allowRoles, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createExpoSchema,
  statusSchema,
  updateExpoSchema,
} from '../validators/expo.validator.js';

const router = Router();
const managers = allowRoles('admin', 'organizer');

router.get('/', optionalAuth, listExpos);
router.get('/mine', protect, managers, myExpos);
router.post('/', protect, managers, validate(createExpoSchema), createExpo);
router.patch('/:id/status', protect, managers, validate(statusSchema), updateExpoStatus);
router.get('/:idOrSlug', optionalAuth, getExpoDetail);
router.get('/:idOrSlug/exhibitors', getExpoExhibitors);
router.patch('/:id', protect, managers, validate(updateExpoSchema), updateExpo);
router.delete('/:id', protect, managers, deleteExpo);

export default router;
