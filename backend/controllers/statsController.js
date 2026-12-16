const { getSupabase } = require('../config/supabase');

const trackVisitor = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: stats, error: fetchError } = await supabase
      .from('site_stats')
      .select('id, total_visitors')
      .eq('id', 1)
      .maybeSingle();

    if (fetchError) throw fetchError;

    const nextVisitors = (stats?.total_visitors || 0) + 1;

    const { error: upsertError } = await supabase
      .from('site_stats')
      .upsert(
        { id: 1, total_visitors: nextVisitors, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      );

    if (upsertError) throw upsertError;

    res.json({ message: 'Visitor tracked', totalVisitors: nextVisitors });
  } catch (err) {
    console.error('Error tracking visitor:', err);
    res.status(500).json({ message: 'Error tracking visitor' });
  }
};

module.exports = { trackVisitor };
