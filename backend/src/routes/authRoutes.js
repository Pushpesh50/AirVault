import { Router } from 'express';
import {
  currentUser,
  login,
  register,
  updateCurrentUser,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

export function createAuthRouter({ authLimiter } = {}) {
  const router = Router();
  const limitMiddleware = authLimiter ? [authLimiter] : [];

  router.post('/register', ...limitMiddleware, register);
  router.post('/login', ...limitMiddleware, login);
  router.get('/me', requireAuth, currentUser);
  router.patch('/me', requireAuth, updateCurrentUser);

  return router;
}

export default createAuthRouter();
