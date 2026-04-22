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
 * Get last login region
 */
export async function getLastLoginRegion(userId) {

  try {

    const { data, error } = await supabase
      .from('users')
      .select('last_login_region')
      .eq('id', userId)
      .maybeSingle();   // ✅ FIX

    if (error) throw error;

    return data?.last_login_region || "UNKNOWN";

  } catch (err) {

    console.warn('[LAST_LOGIN_REGION_ERROR]', err.message);
    return "UNKNOWN";
  }
}


/**
 * Get time since last login
 */
export async function getTimeSinceLastLoginMs(userId) {

  try {

    const { data, error } = await supabase
      .from('users')
      .select('last_login')
      .eq('id', userId)
      .maybeSingle();  // ✅ FIX

    if (error) throw error;

    if (!data?.last_login) return 0;

    return Date.now() - new Date(data.last_login).getTime();

  } catch (err) {

    console.warn('[LAST_LOGIN_TIME_ERROR]', err.message);
    return 0;
  }
}


/**
 * Get transaction hour in IST
 */
export function getTransactionHourIST() {

  const now = new Date();

  const istTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );

  return istTime.getHours();
}


/**
 * Get last N transaction amounts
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
    return [];
  }
}


/**
 * 90-day median transaction amount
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
 * Recent transaction timestamps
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

    return (data || []).map(t =>
      new Date(t.created_at).getTime()
    );

  } catch (err) {

    console.warn('[RECENT_TX_ERROR]', err.message);
    return [];
  }
}


/**
 * Round number detection
 */
export function isRoundNumber(amount) {
  return Number.isInteger(amount) && amount % 10 === 0;
}


/**
 * Liquidity ratio
 */
export async function calculateLiquidityRatio(userId, currentAmount, accountNumber) {

  try {

    const { data, error } = await supabase
      .from('accounts')
      .select('balance')
      .eq('user_id', userId)
      .eq('account_number', accountNumber)
      .maybeSingle();   // ✅ FIX

    if (error) throw error;

    const balance = data?.balance || 0;

    if (balance === 0) return 1;

    return currentAmount / balance;

  } catch (err) {

    console.warn('[LIQUIDITY_ERROR]', err.message);
    return 1;
  }
}


/**
 * Recipient type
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

    return "new";
  }
}


/**
 * Device detection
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

    return true;
  }
}