import axios from 'axios';

export const fetchWealthRecommendations = async (req, res) => {
  try {
    // Read from query (dev mode) OR from auth (future)
    const userId = req.query.user_id || req.user?.id;

    if (!userId) {
      return res.status(400).json({
        error: 'User ID missing'
      });
    }

    const riskScore = req.query.risk_score || 0;
    const goalType = req.query.goal_type || null;

    try {
      const response = await axios.get(
        `${process.env.ML_SERVICE_URL}/api/wealth/recommendations`,
        {
          params: {
            user_id: userId,
            risk_score: riskScore,
            goal_type: goalType
          },
          timeout: 5000
        }
      );

      return res.status(200).json(response.data);

    } catch (externalError) {
      console.error('[WEALTH SERVICE ERROR]', externalError.message);

      return res.status(503).json({
        suppressed: true,
        error: 'Wealth service unavailable',
        message: 'Personalized recommendations temporarily unavailable'
      });
    }

  } catch (error) {
    console.error('[WEALTH CONTROLLER ERROR]', error);

    return res.status(500).json({
      error: 'Internal server error'
    });
  }
};