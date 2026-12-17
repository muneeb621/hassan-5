import { Router } from 'express';
import { z } from 'zod';
import {
  cancelRegistration,
  expoRegistrations,
  myTickets,
  registerForExpo,
} from '../controllers/registration.controller.js';
import { allowRoles, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createRegistrationSchema = z.object({
  expo: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid expo'),
  ticketType: z.enum(['general', 'vip', 'exhibitor', 'speaker']).optional(),
});

router.post('/', protect, validate(createRegistrationSchema), registerForExpo);
router.get('/mine', protect, myTickets);
router.get('/expo/:expoId', protect, allowRoles('admin', 'organizer'), expoRegistrations);
router.delete('/:id', protect, cancelRegistration);

export default router;
