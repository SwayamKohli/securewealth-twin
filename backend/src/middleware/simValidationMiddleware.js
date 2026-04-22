import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const { validateDeviceSIM } = require('../../../security/device-trust/sim_validator.js');

const simValidationMiddleware = async (req, res, next) => {
    const userId = req.user.id;
  const { deviceId } = req.deviceContext;
  const simId = req.body?.simId || req.headers['x-sim-id'];
  
  const simResult = await validateDeviceSIM(userId, deviceId, simId);
  if (!simResult.trusted) {
    return res.status(403).json({ 
      error: 'SIM validation failed', 
      riskContribution: simResult.riskContribution 
    });
  }
  req.simResult = simResult;
  next();
}


export default simValidationMiddleware;

/*
Here, req is having:
1. Headers: req.headers['x-sim-id']
2. userId: req.user.id

O/P
2.deviceContext:{deviceId, payload,generatedAt}
In req.simResult:
return {
    deviceId,
    simId,
    status:           result.status,
    riskContribution: result.riskContribution,
    trusted:          result.status === 'MATCH',
    message:          result.message,
    registeredSim:    result.registeredSim,
    evaluatedAt:      new Date().toISOString(),
  };
*/