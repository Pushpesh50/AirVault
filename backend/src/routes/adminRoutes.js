import { Router } from 'express';
import { listUsers, updateUser } from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/users', listUsers);
adminRouter.patch('/users/:id', updateUser);
