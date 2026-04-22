import axios from 'axios';
import supabase from '../config/supabase.js';

export const fetchWealthRecommendations = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized: user ID missing' });
    }

    const { risk_score = 0, goal_type } = req.query;

    // Optional: fetch user's actual risk score from DB if not provided
    let finalRiskScore = parseInt(risk_score, 10) || 0;
    if (!req.query.risk_score) {
      const { data, error } = await supabase
        .from('transactions')
        .select('risk_score')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (!error && data?.risk_score !== null) {
        finalRiskScore = data.risk_score;
      }
    }

    // Call AI/ML Wealth Service (Port 8000 Gateway)
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    const response = await axios.get(`${mlServiceUrl}/api/wealth/recommendations`, {
      params: {
        user_id: userId,
        risk_score: finalRiskScore,
        goal_type: goal_type || 'education'
      },
      timeout: 5000 // 5 second timeout
    });

    return res.status(200).json(response.data);

  } catch (error) {
    // ✅ Log full error for debugging
    console.error('❌ Wealth Recommendations Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        params: error.config?.params
      }
    });

    // Return helpful error to client
    return res.status(error.response?.status || 500).json({
      error: 'Failed to fetch wealth recommendations',
      message: error.response?.data?.detail || error.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { debug: error.stack })
    });
  }
};