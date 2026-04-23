import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const WEALTH_API_URL = `${API_BASE_URL}/api/wealth`;
const SECURITY_API_URL = `${API_BASE_URL}/api/security`;

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' }
});

const wealthApi = axios.create({
  baseURL: WEALTH_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

const securityApi = axios.create({
  baseURL: SECURITY_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

const setupAuthInterceptor = () => {
  const instances = [api, wealthApi, securityApi];

  const interceptorIds = instances.map(instance =>
    instance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    )
  );

  return () =>
    instances.forEach((instance, index) =>
      instance.interceptors.request.eject(interceptorIds[index])
    );
};

export const securityService = {
  assessTransaction: (transactionData) =>
    securityApi.post('/check', transactionData),

  getAuditTrail: () =>
    securityApi.get('/audit-trail'),

  pauseTransaction: (transactionId) =>
    securityApi.post('/pause-transaction', { transactionId }),

  triggerDemoScenario: (scenario) =>
    securityApi.post('/demo/trigger-scenario', { scenario })
};

export const fetchAuditLogs = () =>
  securityApi.get('/audit-trail');

export const wealthService = {
  getRecommendations: (userId, riskScore = 0, goalType = null) =>
    wealthApi.get('/recommendations', {
      params: {
        user_id: userId,
        risk_score: riskScore,
        goal_type: goalType
      }
    }),

  getNetWorth: (userId) =>
    wealthApi.get(`/net-worth?user_id=${userId}`)
};

export const aiService = {
  scanPhishingMessage: (message) =>
    api.post('/check/phishing', { message })
};

// FIXED SAFETY NUDGE SERVICE
export const safetyNudgeService = {
  getSafetyNudge: (context) =>
    securityApi.post('/safetyNudge', {
      transactionDetails: {
        amount: context.amount,
        payeeId: context.payeeId
      }
    })
};

export { setupAuthInterceptor };
export default api;