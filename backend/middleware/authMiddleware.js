// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const { getSupabase, mapUser } = require('../config/supabase');

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, username, email, phone_number, address, art_style, age, role, created_at')
      .eq('id', decoded.id)
      .maybeSingle();

    if (error || !data) {
      return res.status(401).json({ message: "Token is not valid" });
    }

    req.user = mapUser(data);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token is not valid" });
  }
};

module.exports = authMiddleware;
