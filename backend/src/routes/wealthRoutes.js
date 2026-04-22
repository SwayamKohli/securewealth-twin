import express from 'express';
import { fetchWealthRecommendations } from '../controllers/wealthController.js';
import auth from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/recommendations', auth, fetchWealthRecommendations);

export default router;