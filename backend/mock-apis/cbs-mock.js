import express from 'express';

const router = express.Router();

// Mock AA data
const mockAAData = {
  U0041: {
    user_id: 'U0041',
    monthly_income: 75000,
    monthly_expenses: 45000,
    current_savings: 200000,
    account_balance: 85000,
    liquidity_ratio: 0.40,
    spending_breakdown: {
      needs: 45000,
      wants: 15000,
      savings: 15000
    }
  },

  DEFAULT: {
    user_id: 'DEFAULT',
    monthly_income: 50000,
    monthly_expenses: 35000,
    current_savings: 80000,
    account_balance: 40000,
    liquidity_ratio: 0.30,
    spending_breakdown: {
      needs: 30000,
      wants: 12000,
      savings: 8000
    }
  }
};

// Account Aggregator endpoint
router.get('/account-aggregator', (req, res) => {
  const { user_id } = req.query;

  const data = mockAAData[user_id] || mockAAData.DEFAULT;

  setTimeout(() => {
    res.json(data);
  }, 100);
});

export default router;