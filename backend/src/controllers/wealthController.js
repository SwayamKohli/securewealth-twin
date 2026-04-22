import axios from 'axios';
import supabase from '../config/supabase';
const fetchWealthRecommendations = async (req, res) => {
    try {

        const userId = req.user.id;

        const { data, error } = await supabase
            .from('transactions')
            .select('risk_score')
            .eq('user_id', userId)
            .single();

        const riskScore = data?.risk_score || 0;

        const goalType = req.body.transactionDetails.goalType;

        // Call ML service to get wealth recommendations
        const mlResponse = await axios.get(`${process.env.ML_SERVICE_URL}/wealth-recommendations?`, {
            params: {
                user_id: userId,
                risk_score: riskScore,
                goal_type: goalType
            }
        });

        console.log(response.data);

        return res.json(response.data);
        
    } catch (error) {
        console.error('Error fetching wealth recommendations:', error);
        res.status(500).json({ error: 'Failed to fetch wealth recommendations' });
    }
};