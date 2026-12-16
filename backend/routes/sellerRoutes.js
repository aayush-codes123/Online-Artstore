const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getSupabase, mapUser } = require('../config/supabase');

// Get logged-in seller profile
router.get('/profile', auth, async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, username, email, phone_number, address, art_style, age, role, created_at')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error || !data) return res.status(404).json({ message: 'User not found' });

    res.json(mapUser(data));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
