import { Router } from 'express';
import auth from '../middleware/authMiddleware.js';
import deviceFingerprintMiddleware from '../middleware/deviceFingerprintMiddleware.js';
import simValidationMiddleware from '../middleware/simValidationMiddleware.js';
import intentSecurityMiddleware from '../middleware/intentSecurityMiddleware.js';
import { allowTransaction } from '../controllers/transactionController.js';
import { safetyNudgeCheck } from '../controllers/safetyNudgeController.js';

const router = Router();

// Security Stack Order: Auth -> Device -> SIM -> Security Middleware -> Transaction
router.post('/check', 
  auth, 
  deviceFingerprintMiddleware, 
  simValidationMiddleware, 
  intentSecurityMiddleware, 
  allowTransaction
);

// Safety Nudge Endpoint (Lightweight, no heavy security stack)
// router.post('/safetyNudge', auth, safetyNudgeCheck); [After Login]
router.post('/safetyNudge', safetyNudgeCheck);

export default router;