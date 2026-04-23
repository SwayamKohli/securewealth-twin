import axios from 'axios';

export const analyzePhishing = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    if (!process.env.PHISHING_SERVICE_URL) {
      return res.status(500).json({
        success: false,
        error: 'Phishing service not configured'
      });
    }

    try {
      const response = await axios.post(
        `${process.env.PHISHING_SERVICE_URL}/generate-explanation`,
        { message },
        { timeout: 8000 }
      );

      const data = response.data;

      return res.status(200).json({
        phishing_score: data.phishing_score,
        risk_level: data.risk_level,
        explanation: data.explanation,
        detected_keywords: [] 
      });

    } catch (externalError) {
      console.error('[PHISHING SERVICE ERROR]', externalError.message);

      return res.status(500).json({
        success: false,
        error: 'Phishing analysis service failed'
      });
    }

  } catch (error) {
    console.error('[PHISHING CONTROLLER ERROR]', error);

    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};