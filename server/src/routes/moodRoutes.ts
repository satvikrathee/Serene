import { Router } from 'express';
import {
  createMood,
  getMoods,
  getMoodStats,
  createMoodSchema
} from '../controllers/moodController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createMoodSchema), createMood);
router.get('/', getMoods);
router.get('/stats', getMoodStats);

export default router;
