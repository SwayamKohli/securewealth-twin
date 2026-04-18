import axios from 'axios';

// Base URLs (will be overridden by .env in production)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
const WEALTH_API_URL = `${API_BASE_URL}/wealth`;
const SECURITY_API_URL = `${API_BASE_URL}/security`;
const AI_API_URL = `${API_BASE_URL}/ai`;

// Create axios instances with default configs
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

const aiApi = axios.create({
  baseURL: AI_API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor to add auth token
const setupAuthInterceptor = (store) => {
  const interceptors = [wealthApi, securityApi, aiApi].map(api =>
    api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    )
  );
  return () => interceptors.forEach(id => api.interceptors.eject(id));
};

// Security Service
export const securityService = {
  assessTransaction: (transactionData) => 
    securityApi.post('/assess', transactionData),
  
  getAuditTrail: () => 
    securityApi.get('/audit-trail'),
  
  pauseTransaction: (transactionId) => 
    securityApi.post('/pause-transaction', { transactionId }),
  
  triggerDemoScenario: (scenario) => 
    securityApi.post('/demo/trigger-scenario', { scenario })
};

// Wealth Service
export const wealthService = {
  getRecommendations: (userId) => 
    wealthApi.get(`/recommendations?user_id=${userId}`),
  
  getNetWorth: (userId) => 
    wealthApi.get(`/net-worth?user_id=${userId}`)
};

// AI Service
export const aiService = {
  generateExplanation: (context) => 
    aiApi.post('/generate-explanation', context),
  
  scanPhishingMessage: (message) => 
    aiApi.post('/phishing-scan', { message })
};

// Export setup function
export { setupAuthInterceptor };