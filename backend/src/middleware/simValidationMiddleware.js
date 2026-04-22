import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { validateDeviceSIM } = require('../../../security/device-trust/sim_validator.js');

const simValidationMiddleware = async (req, res, next) => {
  try {

    const userId = req.user?.id;
    const deviceId = req.deviceContext?.deviceId || req.deviceContext?.device_id;

    if (!userId || !deviceId) {
      return res.status(400).json({
        error: "Device context missing",
        message: "User ID or Device ID not found in request context"
      });
    }

    // ─────────────────────────────────────────────
    // DEMO MODE BYPASS (Hackathon Testing)
    // ─────────────────────────────────────────────
    const demoModeHeader = req.headers['x-demo-mode'];
    const simHeader = req.headers['x-sim-id'];

    if (process.env.DEMO_MODE === 'true' || demoModeHeader === 'true') {

      req.simResult = {
        deviceId,
        simId: simHeader || 'DEMO_SIM_001',
        status: 'MATCH',
        riskContribution: 0,
        trusted: true,
        message: 'Demo mode: SIM validation bypassed for testing',
        registeredSim: simHeader || 'DEMO_SIM_001',
        evaluatedAt: new Date().toISOString()
      };

      return next();
    }

    // ─────────────────────────────────────────────
    // PRODUCTION MODE (Strict SIM Validation)
    // ─────────────────────────────────────────────

    const simId = req.body?.simId || simHeader;

    if (!simId) {
      return res.status(400).json({
        error: 'SIM ID required',
        message: 'Provide SIM ID via x-sim-id header or body.simId'
      });
    }

    const simResult = await validateDeviceSIM(userId, deviceId, simId);

    if (!simResult.trusted) {

      return res.status(403).json({
        error: 'SIM validation failed',
        riskContribution: simResult.riskContribution,
        message: simResult.message,
        status: simResult.status
      });

    }

    req.simResult = simResult;

    next();

  } catch (err) {

    console.error('[SIM VALIDATION ERROR]', err);

    return res.status(500).json({
      error: 'SIM validation processing failed'
    });

  }
};

export default simValidationMiddleware;