import { Router } from 'express';
import {
  getCsrfToken,
  register,
  login,
  getMe,
  logout,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { registerValidation, loginValidation } from '../validators/authValidators.js';

const router = Router();

router.get('/csrf-token', getCsrfToken);
router.post('/register', authLimiter, verifyCsrf, registerValidation, validateRequest, register);
router.post('/login', authLimiter, verifyCsrf, loginValidation, validateRequest, login);
router.get('/me', protect, getMe);
router.post('/logout', verifyCsrf, logout);

export default router;
