// backend/src/middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import supabase from '../config/supabase.js';

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to req.user
 * 
 * Usage: app.use('/api/protected', authMiddleware, handler)
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check for Bearer token
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'No authentication token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify JWT
    const decoded = jwt.verify(token, JWT_SECRET);

    // Fetch fresh user data from Supabase (ensures account status is current)
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, phone, email, kyc_status, account_status')
      .eq('id', decoded.id)
      .maybeSingle();

    if (error || !user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User not found'
      });
    }

    // Check account status
    if (user.account_status !== 'active') {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: `Account is ${user.account_status}`
      });
    }

    // Attach user to request object
    req.user = {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      kyc_status: user.kyc_status,
    };

    // Attach device info from headers for downstream use
    req.deviceId = req.headers['x-device-id'];
    req.simId = req.headers['x-sim-id'];

    next();

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }
    
    console.error('Auth middleware error:', err);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: 'Authentication processing failed'
    });
  }
};

/**
 * Optional auth middleware
 * Same as authMiddleware but doesn't fail if no token is present
 * Useful for endpoints that work for both authenticated and guest users
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token - proceed as guest
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const { data: user } = await supabase
      .from('users')
      .select('id, name, phone, email, kyc_status, account_status')
      .eq('id', decoded.id)
      .maybeSingle();

    if (user && user.account_status === 'active') {
      req.user = {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        kyc_status: user.kyc_status,
      };
      req.deviceId = req.headers['x-device-id'];
      req.simId = req.headers['x-sim-id'];
    } else {
      req.user = null;
    }

    next();
  } catch (err) {
    // If token is invalid, just proceed as guest
    req.user = null;
    next();
  }
};

export default authMiddleware;