import express from 'express';
import supabase from '../config/supabase.js';

const router = express.Router();

// GET /api/security/audit-trail
// (Auth removed for demo. Re-enable later if needed)
router.get('/audit-trail', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: false }) // FIXED: correct column
      .limit(50);

    if (error) throw error;

    res.json({ logs: data });

  } catch (err) {
    console.error('Audit trail fetch error:', err.message || err);
    res.status(500).json({ error: err.message || 'Failed to fetch audit logs' });
  }
});

export default router;