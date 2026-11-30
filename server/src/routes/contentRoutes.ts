import { Router } from 'express';
import {
  getPreferences,
  updatePreferences,
  getAffirmations,
  getPrompts,
  getResources,
  subscribeNewsletter,
  unsubscribeNewsletter,
  submitContact,
  subscribeSchema,
  contactSchema
} from '../controllers/contentController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = Router();

// User Preferences (Authenticated)
router.get('/preferences', requireAuth, getPreferences);
router.put('/preferences', requireAuth, updatePreferences);

// Public Content
router.get('/content/affirmations', getAffirmations);
router.get('/content/prompts', getPrompts);
router.get('/content/resources', getResources);

// Newsletter & Contact
router.post('/newsletter/subscribe', validateBody(subscribeSchema), subscribeNewsletter);
router.get('/newsletter/unsubscribe/:token', unsubscribeNewsletter);
router.post('/contact', validateBody(contactSchema), submitContact);

export default router;
