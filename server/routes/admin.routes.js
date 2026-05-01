import express from 'express';
import { getUsers, deleteUser, getAnalytics } from '../controllers/admin.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect, adminOnly);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAnalytics);
export default router;
