import { Router } from 'express';
import {
  getPublicUser,
  listExhibitors,
  listUsers,
  updateMe,
  updateUserByAdmin,
} from '../controllers/user.controller.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { roleUpdateSchema, updateProfileSchema } from '../validators/user.validator.js';

const router = Router();

router.patch('/me', protect, validate(updateProfileSchema), updateMe);
router.get('/exhibitors', listExhibitors);
router.get('/', protect, allowRoles('admin'), listUsers);
router.get('/:id', getPublicUser);
router.patch('/:id/role', protect, allowRoles('admin'), validate(roleUpdateSchema), updateUserByAdmin);

export default router;
