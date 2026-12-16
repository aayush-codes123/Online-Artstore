// controllers/orderController.js
const { getSupabase, mapOrder } = require("../config/supabase");
const { sendOrderConfirmation } = require("../utils/emailService");

exports.placeOrder = async (req, res) => {
  const { artworkId, amount, buyerName, shippingAddress, contactNumber } =
    req.body;
  const userId = req.user.id;

  try {
    const supabase = getSupabase();

    const { data: newOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        buyer_id: userId,
        buyer_name: buyerName,
        shipping_address: shippingAddress,
        contact_number: contactNumber,
        artwork_id: artworkId,
        amount: Number(amount),
        payment_status: "Paid",
      })
      .select("*")
      .single();

    if (orderError) throw orderError;

    const { data: artwork, error: artError } = await supabase
      .from("artworks")
      .select("id, title")
      .eq("id", artworkId)
      .maybeSingle();

    if (artError) throw artError;

    const { error: updateError } = await supabase
      .from("artworks")
      .update({ status: "Sold", updated_at: new Date().toISOString() })
      .eq("id", artworkId);

    if (updateError) throw updateError;

    const buyerEmail = req.user.email;
    if (buyerEmail && artwork) {
      await sendOrderConfirmation(buyerEmail, {
        buyerName,
        artworkTitle: artwork.title,
        amount,
        orderId: newOrder.id,
        shippingAddress,
      });
    }

    return res.status(201).json({
      message: "Order placed successfully!",
      order: mapOrder(newOrder),
    });
  } catch (err) {
    console.error("Order placement failed", err);
    return res
      .status(500)
      .json({ message: "Order placement failed", error: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("orders")
      .select("*, artwork:artworks!artwork_id(*)")
      .eq("buyer_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json((data || []).map((row) => mapOrder(row)));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};
