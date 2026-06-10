// backend/src/controllers/authController.js
import supabase from '../config/supabase.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { generateDeviceFingerprint } = require('../../../security/utils/device_fingerprint.js');

// JWT config
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = '15m'; // 15 minutes as per security spec

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { name, phone, email, password, deviceMeta } = req.body;

    // Validation
    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'Name, phone, and password are required' });
    }

    // Phone validation (Indian format)
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ error: 'Invalid phone number format' });
    }

    // Password strength check
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .or(`phone.eq.${phone},email.eq.${email || ''}`)
      .maybeSingle();

    if (checkError) {
      console.error('User check error:', checkError);
      return res.status(500).json({ error: 'Database error' });
    }

    if (existingUser) {
      return res.status(409).json({ 
        error: 'User already exists with this phone or email' 
      });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Generate device fingerprint
    const { device_id: deviceId } = generateDeviceFingerprint({
      ...deviceMeta,
      ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });

    // Create user record
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{
        name,
        phone,
        email: email || null,
        password_hash: passwordHash,
        kyc_status: 'pending',
        account_status: 'active',
        last_known_device_id: deviceId,
        last_login_region: deviceMeta?.timezone?.split('/')[1] || 'Unknown',
      }])
      .select()
      .single();

    if (insertError) {
      console.error('User insert error:', insertError);
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // Register device in devices table
    await supabase.from('devices').insert([{
      user_id: newUser.id,
      device_id: deviceId,
      device_name: deviceMeta?.platform || 'Unknown Device',
      status: 'active',
      current_sim_id: req.headers['x-sim-id'] || null,
    }]);

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: newUser.id, 
        phone: newUser.phone,
        email: newUser.email 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    // Return user data (excluding sensitive fields)
    const userResponse = {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      email: newUser.email,
      kyc_status: newUser.kyc_status,
    };

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: userResponse,
      device_trusted: true, // First device is auto-trusted
    });

  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Login existing user
 * POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { phone, password, deviceMeta } = req.body;
    const deviceId = req.headers['x-device-id'];
    const simId = req.headers['x-sim-id'];

    // Validation
    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone and password are required' });
    }

    // Find user by phone
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (fetchError) {
      console.error('User fetch error:', fetchError);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      // Security: Use same error message to prevent user enumeration
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check account status
    if (user.account_status !== 'active') {
      return res.status(403).json({ error: 'Account is not active' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      // Increment failed login attempts
      await supabase
        .from('users')
        .update({ 
          failed_login_attempts: (user.failed_login_attempts || 0) + 1 
        })
        .eq('id', user.id);

      // Lock account after 5 failed attempts
      if ((user.failed_login_attempts || 0) + 1 >= 5) {
        await supabase
          .from('users')
          .update({ account_status: 'locked' })
          .eq('id', user.id);
        return res.status(403).json({ error: 'Account locked due to multiple failed attempts' });
      }

      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Reset failed attempts on successful login
    if (user.failed_login_attempts > 0) {
      await supabase
        .from('users')
        .update({ failed_login_attempts: 0 })
        .eq('id', user.id);
    }

    // Check device trust
    let deviceTrusted = false;
    if (deviceId) {
      const { data: device } = await supabase
        .from('devices')
        .select('id')
        .eq('user_id', user.id)
        .eq('device_id', deviceId)
        .maybeSingle();
      
      deviceTrusted = !!device;
    }

    // Update last login info
    await supabase
      .from('users')
      .update({
        last_login: new Date().toISOString(),
        last_login_ip: req.ip || req.headers['x-forwarded-for'],
        last_login_region: deviceMeta?.timezone?.split('/')[1] || 'Unknown',
        last_known_device_id: deviceId,
      })
      .eq('id', user.id);

    // Register new device if not already trusted
    if (deviceId && !deviceTrusted) {
      await supabase.from('devices').insert([{
        user_id: user.id,
        device_id: deviceId,
        device_name: deviceMeta?.platform || 'Unknown Device',
        status: 'active',
        current_sim_id: simId || null,
      }]);
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        phone: user.phone,
        email: user.email 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    // Return user data
    const userResponse = {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      kyc_status: user.kyc_status,
    };

    res.json({
      message: 'Login successful',
      token,
      user: userResponse,
      device_trusted: deviceTrusted,
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Refresh token endpoint
 * POST /api/auth/refresh
 */
export const refreshToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Refresh token required' });
    }

    // Verify and decode token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Check if user still exists and is active
    const { data: user } = await supabase
      .from('users')
      .select('id, account_status')
      .eq('id', decoded.id)
      .maybeSingle();

    if (!user || user.account_status !== 'active') {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    // Generate new token
    const newToken = jwt.sign(
      { 
        id: user.id, 
        phone: decoded.phone,
        email: decoded.email 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({ token: newToken });

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    console.error('Refresh error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Logout endpoint (client-side token removal, but we can log it)
 * POST /api/auth/logout
 */
export const logout = async (req, res) => {
  // In a stateless JWT system, logout is client-side (delete token)
  // But we can log the logout event for audit
  try {
    const userId = req.user?.id;
    
    if (userId) {
      // Log logout event to audit_logs via our audit service
      const { logSecurityEvent } = require('../../../security/utils/audit_logger.js');
      await logSecurityEvent({
        user_id: userId,
        device_id: req.headers['x-device-id'],
        user_action: 'USER_LOGOUT',
        risk_score: 0,
        classification: 'INFO',
        decision: 'INFO',
        detected_anomalies: [],
        breakdown: {},
        metadata: { ip: req.ip }
      });
    }

    res.json({ message: 'Logout successful' });
  } catch (err) {
    console.error('Logout error:', err);
    // Don't fail the response if audit logging fails
    res.json({ message: 'Logout successful' });
  }
};