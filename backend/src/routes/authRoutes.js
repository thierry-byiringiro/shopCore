import express from 'express';
import { login, register, changePassword } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public Routes
router.post('/login', login);
router.post('/register', register);

// Protected Routes (Requires a valid JWT)
router.put('/change-password', authenticateToken, changePassword);

export default router;