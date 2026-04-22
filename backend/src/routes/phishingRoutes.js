import express from 'express';
import Router from 'express';
import auth from '../middleware/authMiddleware';
import { analyzePhishing } from '../controllers/phishingController';
const router = Router();

router.post('/phishing', auth, analyzePhishing);

export default router;