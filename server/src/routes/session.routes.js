import { Router } from 'express';
import {
  createSession,
  deleteSession,
  listSessions,
  myAgenda,
  registerForSession,
  toggleBookmark,
  unregisterFromSession,
  updateSession,
} from '../controllers/session.controller.js';
import { allowRoles, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createSessionSchema,
  updateSessionSchema,
} from '../validators/session.validator.js';

const router = Router();
const managers = allowRoles('admin', 'organizer');

router.get('/agenda/me', protect, myAgenda);
router.get('/expo/:expoId', optionalAuth, listSessions);
router.post('/', protect, managers, validate(createSessionSchema), createSession);
router.patch('/:id', protect, managers, validate(updateSessionSchema), updateSession);
router.delete('/:id', protect, managers, deleteSession);
router.post('/:id/register', protect, registerForSession);
router.delete('/:id/register', protect, unregisterFromSession);
router.post('/:id/bookmark', protect, toggleBookmark);

export default router;
