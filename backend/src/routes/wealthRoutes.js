import express from 'express';
import Router from 'express';
import { fetchWealthRecommendations } from '../controllers/wealthController.js';
import auth from '../middleware/authMiddleware.js';

const router = Router();

router.get('/getReccomendations', auth, fetchWealthRecommendations);

export default router;