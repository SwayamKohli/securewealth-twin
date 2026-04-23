// backend/src/routes/authRoutes.js
import express from 'express';
import { register, login, refreshToken, logout } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);

// Protected routes
router.post('/logout', authMiddleware, logout);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Auth Service' });
});

export default router;