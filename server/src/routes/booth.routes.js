import { Router } from 'express';
import { z } from 'zod';
import {
  bulkCreateBooths,
  createBooth,
  deleteBooth,
  listBooths,
  myBooths,
  releaseBooth,
  reserveBooth,
  trackBoothView,
  updateBooth,
  updateBoothDetails,
} from '../controllers/booth.controller.js';
import { allowRoles, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBoothSchema, updateBoothSchema } from '../validators/booth.validator.js';

const router = Router();
const managers = allowRoles('admin', 'organizer');

const boothDetailsSchema = z.object({
  description: z.string().trim().max(1000).optional(),
  products: z.array(z.string().trim().max(80)).max(30).optional(),
  staff: z
    .array(
      z.object({
        name: z.string().trim().max(80).optional(),
        role: z.string().trim().max(80).optional(),
        email: z.string().trim().max(120).optional(),
      }),
    )
    .max(20)
    .optional(),
});

const bulkSchema = z.object({
  booths: z.array(createBoothSchema).min(1).max(120),
});

router.get('/me', protect, allowRoles('exhibitor'), myBooths);
router.get('/expo/:expoId', optionalAuth, listBooths);
router.post('/expo/:expoId/bulk', protect, managers, validate(bulkSchema), bulkCreateBooths);
router.post('/expo/:expoId', protect, managers, validate(createBoothSchema), createBooth);
router.patch('/:id', protect, managers, validate(updateBoothSchema), updateBooth);
router.delete('/:id', protect, managers, deleteBooth);
router.post('/:id/reserve', protect, allowRoles('exhibitor'), reserveBooth);
router.post('/:id/release', protect, allowRoles('exhibitor'), releaseBooth);
router.put('/:id/details', protect, allowRoles('exhibitor'), validate(boothDetailsSchema), updateBoothDetails);
router.post('/:id/view', trackBoothView);

export default router;
