import express from 'express';
import { fetchWealthRecommendations } from '../controllers/wealthController.js';

const router = express.Router();

// Dev mode (no auth)
router.get('/recommendations', fetchWealthRecommendations);

export default router;