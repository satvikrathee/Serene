import { Router } from 'express';
import expressRateLimit from 'express-rate-limit';
import {
  signup,
  login,
  refresh,
  logout,
  getMe,
  exportMyData,
  deleteAccount,
  signupSchema,
  loginSchema
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const authLimiter = expressRateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20, // 20 requests per window
  message: { error: 'Too many authentication attempts. Please pause for a moment.' },
  standardHeaders: true,
  legacyHeaders: false
});

const router = Router();

router.post('/signup', authLimiter, validateBody(signupSchema), signup);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

router.get('/me', requireAuth, getMe);
router.get('/export', requireAuth, exportMyData);
router.delete('/account', requireAuth, deleteAccount);

export default router;
