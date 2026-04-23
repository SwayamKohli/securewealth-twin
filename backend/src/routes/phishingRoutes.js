import express from 'express';
import Router from 'express';
import auth from '../middleware/authMiddleware.js';
import { analyzePhishing } from '../controllers/phishingController.js';
const router = Router();

// router.post('/phishing', auth, analyzePhishing); [after login setup]
router.post('/phishing', analyzePhishing);

export default router;