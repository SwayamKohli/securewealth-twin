import express from 'express';
import Router from 'express';
import auth from '../middleware/authMiddleware';
import deviceFingerprintMiddleware from '../middleware/deviceFingerprintMiddleware';
import simValidationMiddleware from '../middleware/simValidationMiddleware';
import intentSecurityMiddleware from '../middleware/intentSecurityMiddleware';
import { allowTransaction } from '../controllers/transactionController.js';
import { safetyNudgeCheck } from '../controllers/safetyNudgeController.js';


const router = Router();

router.post('/check', auth, deviceFingerprintMiddleware, simValidationMiddleware,intentSecurityMiddleware, allowTransaction);
router.post('/safetyNudge', auth, safetyNudgeCheck);

export default router;