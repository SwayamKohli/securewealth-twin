import axios from 'axios';

const analyzePhishingMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is nill' });
    }

    const user = req.user;

    const response = await axios.post(`${process.env.PHISHING_SERVICE_URL}/generate-explanation`,{message},);

    // 4. Send response back to frontend
    return res.status(200).json({
      success: true,
      data: response.data
    });

  } catch (error) {
    console.error('Phishing analysis error:', error.message);

    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        error: error.response.data
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

export default analyzePhishingMessage;