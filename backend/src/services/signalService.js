import axios from 'axios';
import supabase from '../config/supabase.js';

/**
 * Get IP region from IP address
 */
export async function getIPRegion(ip) {
  try {
    if (!ip || ip === '::1' || ip === '127.0.0.1') {
      return "LOCALHOST";
    }
    const response = await axios.get(`https://ipapi.co/${ip}/json/`);
    const { city, region, country } = response.data;
    return `${city || 'Unknown'}, ${region || 'NA'}, ${country || 'IN'}`;
  } catch (err) {
    console.error('[IP_REGION_ERROR]', err.message);
    return "UNKNOWN";
  }
}

/**
 * Get last login region from user record
 */
export async function getLastLoginRegion(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('last_login_region')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  return data?.last_login_region || null;
}

/**
 * Get milliseconds since last login
 */
export async function getTimeSinceLastLoginMs(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('last_login')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  if (!data?.last_login) return 0;
  return Date.now() - new Date(data.last_login).getTime();
}

/**
 * Get current hour in IST (0-23)
 */
export function getTransactionHourIST() {
  const now = new Date();
  const istTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  return istTime.getHours();
}

/**
 * Get last N transaction amounts for a user
 */
export async function getLastNTransactionAmounts(userId, n = 20) {
  const { data, error } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(n);
  
  if (error) throw error;
  return data.map(t => t.amount);
}

/**
 * Get 90-day median transaction amount
 */
export async function getNinetyDayMedianTransactionAmount(userId) {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  
  const { data, error } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .gte('created_at', ninetyDaysAgo.toISOString());
  
  if (error) throw error;
  
  const amounts = data.map(t => t.amount).sort((a, b) => a - b);
  if (amounts.length === 0) return 0;
  
  const mid = Math.floor(amounts.length / 2);
  return amounts.length % 2 === 0
    ? (amounts[mid - 1] + amounts[mid]) / 2
    : amounts[mid];
}

/**
 * Get recent transaction timestamps
 */
export async function getRecentTransactionTimestamps(userId, limit = 10) {
  const { data, error } = await supabase
    .from('transactions')
    .select('created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) throw error;
  return data.map(t => new Date(t.created_at).getTime());
}

/**
 * Check if amount is a round number (divisible by 10, integer)
 */
export function isRoundNumber(amount) {
  return Number.isInteger(amount) && amount % 10 === 0;
}

/**
 * Calculate liquidity ratio: transaction amount / account balance
 */
export async function calculateLiquidityRatio(userId, currentAmount, accountNumber) {
  const { data, error } = await supabase
    .from('accounts')
    .select('balance')
    .eq('user_id', userId)
    .eq('account_number', accountNumber)
    .single();
  
  if (error) throw error;
  
  const balance = data?.balance || 0;
  if (balance === 0) return 1; // Edge case: avoid division by zero
  return currentAmount / balance;
}

/**
 * Check if recipient is known (exists in user's transaction history)
 */
export async function checkRecipientType(userId, payeeId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('id')
    .eq('user_id', userId)
    .eq('payee_id', payeeId)
    .limit(1);
  
  if (error) {
    console.error('[RECIPIENT_CHECK_ERROR]', error.message);
    return "new"; // Fail-safe: treat as new if error
  }
  
  return (data && data.length > 0) ? "known" : "new";
}

/**
 * Check if device is new for this user
 */
export async function isNewDevice(userId, deviceId) {
  const { data, error } = await supabase
    .from('devices')
    .select('id')
    .eq('user_id', userId)
    .eq('device_id', deviceId)
    .limit(1);
  
  if (error) {
    console.error('[DEVICE_CHECK_ERROR]', error.message);
    return true; // Fail-safe: treat as new if error
  }
  
  return !(data && data.length > 0);
}