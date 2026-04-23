/**
 * @file signalService.js
 * @description Data extraction layer for the 5 SURAKSHA signals
 *
 * All functions query Supabase PostgreSQL with proper error handling.
 * Zero third-party trust: no external APIs except ipapi.co (with fallback).
 *
 * @engineer Mahak + Aayat
 * @compliance RBI/2025-26/219 | NIST SP 800-63B
 */

import axios from 'axios';
import supabase from '../config/supabase.js';

/**
 * Get IP geolocation region
 * Fallback to "UNKNOWN" if ipapi.co is unreachable
 */
export async function getIPRegion(ip) {
  try {
    if (!ip || ip === '::1' || ip === '127.0.0.1') {
      return "LOCALHOST";
    }

    const response = await axios.get(`https://ipapi.co/${ip}/json/`, {
      timeout: 3000 // Fail fast
    });

    const { city, region, country } = response.data;
    return `${city || 'Unknown'}, ${region || 'NA'}, ${country || 'IN'}`;

  } catch (err) {
    console.warn('[IP_REGION_ERROR]', err.message);
    return "UNKNOWN"; // Never block on geolocation failure
  }
}

/**
 * Get user's last login region from Supabase
 */
export async function getLastLoginRegion(userId) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('last_login_region')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data?.last_login_region || "UNKNOWN";

  } catch (err) {
    console.warn('[LAST_LOGIN_REGION_ERROR]', err.message);
    return "UNKNOWN";
  }
}

/**
 * Get milliseconds since user's last login
 */
export async function getTimeSinceLastLoginMs(userId) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('last_login')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    if (!data?.last_login) return 0;

    return Date.now() - new Date(data.last_login).getTime();

  } catch (err) {
    console.warn('[LAST_LOGIN_TIME_ERROR]', err.message);
    return 0;
  }
}

/**
 * Get current hour in Indian Standard Time (IST)
 */
export function getTransactionHourIST() {
  const now = new Date();
  const istTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  return istTime.getHours(); // 0–23
}

/**
 * Get user's last N transaction amounts for structural analysis
 */
export async function getLastNTransactionAmounts(userId, n = 20) {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(n);

    if (error) throw error;
    return (data || []).map(t => t.amount);

  } catch (err) {
    console.warn('[TX_HISTORY_ERROR]', err.message);
    return []; // Empty array = no history = higher risk via structural scorer
  }
}

/**
 * Calculate 90-day median transaction amount for baseline comparison
 */
export async function getNinetyDayMedianTransactionAmount(userId) {
  try {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', userId)
      .gte('created_at', ninetyDaysAgo.toISOString());

    if (error) throw error;

    const amounts = (data || [])
      .map(t => t.amount)
      .filter(a => typeof a === 'number' && a > 0)
      .sort((a, b) => a - b);

    if (amounts.length === 0) return 0;

    const mid = Math.floor(amounts.length / 2);
    return amounts.length % 2 === 0
      ? (amounts[mid - 1] + amounts[mid]) / 2
      : amounts[mid];

  } catch (err) {
    console.warn('[MEDIAN_TX_ERROR]', err.message);
    return 0;
  }
}

/**
 * Get recent transaction timestamps for velocity analysis
 */
export async function getRecentTransactionTimestamps(userId, limit = 10) {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return (data || [])
      .map(t => new Date(t.created_at).getTime())
      .filter(ts => !isNaN(ts));

  } catch (err) {
    console.warn('[RECENT_TX_ERROR]', err.message);
    return [];
  }
}

/**
 * Detect if amount is a round number (Benford's Law baseline)
 */
export function isRoundNumber(amount) {
  return Number.isInteger(amount) && amount % 10 === 0;
}

/**
 * Calculate liquidity ratio: amount / account balance
 * High ratio = higher risk of drain-out
 */
export async function calculateLiquidityRatio(userId, currentAmount, accountNumber) {
  try {
    const { data, error } = await supabase
      .from('accounts')
      .select('balance')
      .eq('user_id', userId)
      .eq('account_number', accountNumber)
      .maybeSingle();

    if (error) throw error;

    const balance = data?.balance || 0;
    if (balance === 0) return 1; // Max risk if no balance info

    return Math.min(currentAmount / balance, 1); // Cap at 1.0

  } catch (err) {
    console.warn('[LIQUIDITY_ERROR]', err.message);
    return 1; // Fail secure: assume high liquidity risk
  }
}

/**
 * Check if recipient is known (in user's transaction history)
 */
export async function checkRecipientType(userId, payeeId) {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('id')
      .eq('user_id', userId)
      .eq('payee_id', payeeId)
      .limit(1);

    if (error) throw error;

    return (data && data.length > 0) ? "known" : "new";

  } catch (err) {
    console.warn('[RECIPIENT_CHECK_ERROR]', err.message);
    return "new"; // Fail secure: treat unknown as higher risk
  }
}

/**
 * Check if device is registered to user
 */
export async function isNewDevice(userId, deviceId) {
  try {
    const { data, error } = await supabase
      .from('devices')
      .select('id')
      .eq('user_id', userId)
      .eq('device_id', deviceId)
      .limit(1);

    if (error) throw error;

    return !(data && data.length > 0);

  } catch (err) {
    console.warn('[DEVICE_CHECK_ERROR]', err.message);
    return true; // Fail secure: treat unknown device as new
  }
}