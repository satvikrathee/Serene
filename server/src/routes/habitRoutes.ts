import { Router } from 'express';
import {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleHabitComplete,
  getHabitStreaks,
  createHabitSchema,
  updateHabitSchema,
  completeHabitSchema
} from '../controllers/habitController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', getHabits);
router.post('/', validateBody(createHabitSchema), createHabit);
router.put('/:id', validateBody(updateHabitSchema), updateHabit);
router.delete('/:id', deleteHabit);
router.post('/:id/complete', validateBody(completeHabitSchema), toggleHabitComplete);
router.get('/streaks', getHabitStreaks);

export default router;
