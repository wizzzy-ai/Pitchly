import { Router } from 'express';
import { login, register, me, logout } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { registrationLimiter, loginLimiter } from '../middleware/authRateLimiter.js';
import { requireCsrf, issueCsrfToken } from '../middleware/csrfMiddleware.js';

const router = Router();
router.get('/csrf', issueCsrfToken);
router.post('/register', registrationLimiter, requireCsrf, register);
router.post('/login', loginLimiter, requireCsrf, login);
router.get('/me', requireAuth, me);
router.post('/logout', requireAuth, requireCsrf, logout);
export default router;
