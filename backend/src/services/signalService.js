const axios = require('axios');
import supabase from '../config/supabase';

async function getIPRegion(ip) {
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

async function getLastLoginRegion(userId) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('users')
    .select('last_login_region')
    .eq('id', userId)
    .single();

  if (error) throw error;

  return data?.last_login_region || null;
}

async function getTimeSinceLastLoginMs(userId) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('users')
    .select('last_login')
    .eq('id', userId)
    .single();

  if (error) throw error;

  if (!data?.last_login) return 0;

  return Date.now() - new Date(data.last_login).getTime();
}

function getTransactionHourIST() {
  const now = new Date();

  const istTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );

  return istTime.getHours(); // 0–23
}

async function getLastNTransactionAmounts(userId, n = 20) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(n);

  if (error) throw error;

  return data.map(t => t.amount);
}

async function getNinetyDayMedianTransactionAmount(userId) {
  const supabase = await initSupabase();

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

async function getRecentTransactionTimestamps(userId, limit = 10) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('transactions')
    .select('created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data.map(t => new Date(t.created_at).getTime());
}

function isRoundNumber(amount) {
  return Number.isInteger(amount) && amount % 10 === 0;
}

async function calculateLiquidityRatio(userId, currentAmount) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('accounts')
    .select('balance')
    .eq('user_id', userId)
    .single();

  if (error) throw error;

  const balance = data?.balance || 0;

  if (balance === 0) return 1;

  return currentAmount / balance;
}

async function checkRecipientType(userId, payeeId) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('transactions')
    .select('id') // minimal column for efficiency
    .eq('user_id', userId)
    .eq('payee_id', payeeId)
    .limit(1); // IMPORTANT: stops early

  if (error) {
    console.error('[RECIPIENT_CHECK_ERROR]', error.message);
    return "new"; // fail-safe
  }

  return (data && data.length > 0) ? "known" : "new";
}

async function isNewDevice(userId, deviceId) {
  const supabase = await initSupabase();

  const { data, error } = await supabase
    .from('devices')
    .select('id')
    .eq('user_id', userId)
    .eq('device_id', deviceId)
    .limit(1);

  if (error) {
    console.error('[DEVICE_CHECK_ERROR]', error.message);
    return true; // fail-safe → treat as new
  }

  return !(data && data.length > 0);
}
