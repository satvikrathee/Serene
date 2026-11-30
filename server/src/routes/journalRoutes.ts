import { Router } from 'express';
import {
  getJournals,
  createJournal,
  updateJournal,
  deleteJournal,
  createJournalSchema,
  updateJournalSchema
} from '../controllers/journalController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', getJournals);
router.post('/', validateBody(createJournalSchema), createJournal);
router.put('/:id', validateBody(updateJournalSchema), updateJournal);
router.delete('/:id', deleteJournal);

export default router;
