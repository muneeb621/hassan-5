import { Router } from 'express';
import { expoAnalytics, overview } from '../controllers/analytics.controller.js';
import { allowRoles, protect } from '../middleware/auth.js';

const router = Router();
const managers = allowRoles('admin', 'organizer');

router.get('/overview', protect, managers, overview);
router.get('/expos/:expoId', protect, managers, expoAnalytics);

export default router;
