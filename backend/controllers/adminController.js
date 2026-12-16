const { getSupabase, mapUser, mapArtwork } = require("../config/supabase");

exports.getDashboardStats = async (req, res) => {
  try {
    const supabase = getSupabase();

    const [
      sellersRes,
      buyersRes,
      artworksCountRes,
      salesCountRes,
      paidOrdersRes,
      allArtworksRes,
      siteStatsRes,
    ] = await Promise.all([
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "seller"),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "buyer"),
      supabase.from("artworks").select("id", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("payment_status", "Paid"),
      supabase
        .from("orders")
        .select(
          "buyer_id, artwork_id, amount, created_at, buyer:users!buyer_id(full_name), artwork:artworks!artwork_id(title)"
        )
        .eq("payment_status", "Paid"),
      supabase.from("artworks").select("id, title, label, views, image_url"),
      supabase
        .from("site_stats")
        .select("total_visitors")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    const totalSellers = sellersRes.count || 0;
    const totalBuyers = buyersRes.count || 0;
    const totalArtworks = artworksCountRes.count || 0;
    const totalSales = salesCountRes.count || 0;

    const paidOrders = paidOrdersRes.data || [];
    const totalRevenue = paidOrders.reduce(
      (sum, o) => sum + Number(o.amount || 0),
      0
    );

    // Top buyer
    const buyerTotals = new Map();
    for (const order of paidOrders) {
      const key = order.buyer_id;
      const existing = buyerTotals.get(key) || {
        name: order.buyer?.full_name || "Collector",
        purchases: 0,
        totalSpent: 0,
      };
      existing.purchases += 1;
      existing.totalSpent += Number(order.amount || 0);
      buyerTotals.set(key, existing);
    }
    const topBuyer =
      Array.from(buyerTotals.values()).sort(
        (a, b) => b.purchases - a.purchases
      )[0] || null;

    // Sales by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthBuckets = new Map();
    for (const order of paidOrders) {
      const dt = new Date(order.created_at);
      if (dt < sixMonthsAgo) continue;
      const monthKey = `${dt.getFullYear()}-${String(
        dt.getMonth() + 1
      ).padStart(2, "0")}`;
      const bucket = monthBuckets.get(monthKey) || {
        month: monthKey,
        sales: 0,
        revenue: 0,
      };
      bucket.sales += 1;
      bucket.revenue += Number(order.amount || 0);
      monthBuckets.set(monthKey, bucket);
    }
    const formattedSalesByMonth = Array.from(monthBuckets.values()).sort(
      (a, b) => a.month.localeCompare(b.month)
    );

    // Artworks by category & most viewed
    const allArtworks = allArtworksRes.data || [];
    const categoryCounts = new Map();
    for (const art of allArtworks) {
      const cat = art.label || "Uncategorized";
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    }
    const formattedArtworksByCategory = Array.from(categoryCounts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const mostViewedArtworks = [...allArtworks]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5)
      .map((art) => ({
        _id: art.id,
        title: art.title,
        views: art.views || 0,
        imageUrl: art.image_url,
      }));

    // Top 5 selling artworks
    const artworkSales = new Map();
    for (const order of paidOrders) {
      const key = order.artwork_id;
      const existing = artworkSales.get(key) || {
        title: order.artwork?.title || "Untitled",
        sales: 0,
      };
      existing.sales += 1;
      artworkSales.set(key, existing);
    }
    const formattedTopArtworks = Array.from(artworkSales.values())
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    const totalVisitors = siteStatsRes.data?.total_visitors || 0;

    res.json({
      totalSellers,
      totalBuyers,
      totalArtworks,
      totalSales,
      totalRevenue,
      totalVisitors,
      topBuyer,
      salesByMonth: formattedSalesByMonth,
      artworksByCategory: formattedArtworksByCategory,
      topSellingArtworks: formattedTopArtworks,
      mostViewedArtworks,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};

exports.getPendingArtworks = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("artworks")
      .select("*, seller:users!seller_id(id, full_name, email)")
      .eq("verification_status", "Pending")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json((data || []).map((row) => mapArtwork(row)));
  } catch (error) {
    res.status(500).json({ message: "Error fetching pending artworks" });
  }
};

exports.verifyArtwork = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const supabase = getSupabase();
    const { data: artwork, error } = await supabase
      .from("artworks")
      .update({
        verification_status: status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!artwork) return res.status(404).json({ message: "Artwork not found" });

    res.json({ message: `Artwork ${status}`, artwork: mapArtwork(artwork) });
  } catch (error) {
    res.status(500).json({ message: "Error verifying artwork" });
  }
};

exports.getAllSellers = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: sellers, error: sellersError } = await supabase
      .from("users")
      .select(
        "id, full_name, username, email, phone_number, address, art_style, role, created_at"
      )
      .eq("role", "seller");

    if (sellersError) throw sellersError;

    const sellerIds = (sellers || []).map((s) => s.id);
    let artworks = [];
    if (sellerIds.length > 0) {
      const { data: artData, error: artError } = await supabase
        .from("artworks")
        .select("*")
        .in("seller_id", sellerIds);
      if (artError) throw artError;
      artworks = artData || [];
    }

    const sellersWithArtworks = (sellers || []).map((seller) => {
      const sellerArts = artworks
        .filter((a) => a.seller_id === seller.id)
        .map((a) => mapArtwork(a));
      return {
        ...mapUser(seller),
        artworkCount: sellerArts.length,
        artworks: sellerArts,
      };
    });

    res.json(sellersWithArtworks);
  } catch (error) {
    console.error("Error fetching sellers:", error);
    res.status(500).json({ message: "Error fetching sellers" });
  }
};

exports.deleteSeller = async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabase();

    const { data: deleted, error } = await supabase
      .from("users")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!deleted) {
      return res.status(404).json({ message: "Seller not found" });
    }

    res.json({ message: "Seller and their artworks deleted successfully" });
  } catch (error) {
    console.error("Error deleting seller:", error);
    res.status(500).json({ message: "Error deleting seller" });
  }
};
