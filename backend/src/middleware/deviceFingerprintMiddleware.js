import { createRequire } from 'module';
import supabase from '../config/supabase.js';
const require = createRequire(import.meta.url);

const { getDeviceContext } = require('../../../security/device-trust/fingerprint_service.js');

const deviceFingerprintMiddleware = async (req, res, next) => {
  try {
    // 1. Extract device information from request (headers, IP, user-agent, etc.)
    const deviceContext = await getDeviceContext(req);
    req.deviceContext = deviceContext;
    console.log('DEVICE CONTEXT:', deviceContext);
    //save device id in users db
    try{
        const { data, error } = await supabase.from('users')
            .update({ last_known_device_id: deviceContext.deviceId })
            .eq('id', req.user.id);
    } catch(err){
        console.error('Error updating device ID in database:', err);
    }

    ///////////////////save data in devices db///////////////////

    next();
  } catch (err) {
    return res.status(500).json({ error: 'Device fingerprint failed' });
  }
}
export default deviceFingerprintMiddleware;


/**
 * Device Fingerprint Middleware
 * Extracts and validates device information from the request
 * PLEASE SHARE IP AND USER-AGENT IN HEADERS AND REST ALL IN REQ.BODY.DEVICEMETA
 *I/P PATTERN
    ip:         req.ip
                  || headers['x-forwarded-for']
                  || headers['x-real-ip']
                  || 'unknown',

    userAgent:  headers['user-agent'] || 'unknown',

    // req.body.deviceMeta
    screen:     meta.screen      || headers['x-screen']     || 'unknown',
    timezone:   meta.timezone    || headers['x-timezone']   || 'unknown',
    language:   meta.language    || headers['accept-language']?.split(',')[0] || 'unknown',
    platform:   meta.platform    || headers['x-platform']   || 'unknown',
    colorDepth: meta.colorDepth  || headers['x-color-depth']|| 'unknown',

    O/P PATTERN
    {deviceId, payload, generatedAt}

    canonicalize payload and generate deviceId as sha256(canonicalized_payload)


    WHERE PAYLOAD IS:
    return {
    ip:         meta.ip         || 'unknown',
    userAgent:  meta.userAgent  || 'unknown',
    screen:     meta.screen     || 'unknown',      // e.g. "1920x1080"
    timezone:   meta.timezone   || 'unknown',      // e.g. "Asia/Kolkata"
    language:   meta.language   || 'unknown',      // e.g. "en-IN"
    platform:   meta.platform   || 'unknown',      // e.g. "Win32", "Linux"
    colorDepth: meta.colorDepth || 'unknown',      // e.g. "24"
  };

 */