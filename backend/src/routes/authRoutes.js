import express from 'express';
import { login, register, changePassword } from '../controllers/authController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public Routes
router.post('/login', login);
router.post('/register', register);

// Protected Routes (Requires a valid JWT)
router.put('/change-password', authMiddleware, changePassword);

export default router;