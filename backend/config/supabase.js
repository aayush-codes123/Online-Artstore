const { createClient } = require("@supabase/supabase-js");

let supabaseClient = null;

function getSupabase() {
  if (supabaseClient) return supabaseClient;

  const url = process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment variables."
    );
  }

  supabaseClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseClient;
}

function mapUser(row, { includePassword = false } = {}) {
  if (!row) return null;
  const user = {
    _id: row.id,
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    phoneNumber: row.phone_number,
    address: row.address,
    artStyle: row.art_style,
    age: row.age,
    role: row.role,
    createdAt: row.created_at,
  };
  if (includePassword) {
    user.password = row.password;
  }
  return user;
}

function mapArtwork(row, sellerRow = null) {
  if (!row) return null;
  const sellerObj = sellerRow || row.seller || row.users || null;
  const mappedSeller = sellerObj
    ? {
        _id: sellerObj.id,
        id: sellerObj.id,
        fullName: sellerObj.full_name,
        username: sellerObj.username,
        email: sellerObj.email,
      }
    : row.seller_id;

  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    label: row.label,
    status: row.status,
    verificationStatus: row.verification_status,
    views: row.views ?? 0,
    details: row.details || {},
    imageUrl: row.image_url,
    storagePath: row.storage_path || row.cloudinary_public_id || null,
    seller: mappedSeller,
    sellerName: sellerObj ? sellerObj.full_name : undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrder(row, artworkRow = null) {
  if (!row) return null;
  const artObj = artworkRow || row.artwork || row.artworks || null;
  return {
    _id: row.id,
    id: row.id,
    buyer: row.buyer_id,
    buyerName: row.buyer_name,
    shippingAddress: row.shipping_address,
    contactNumber: row.contact_number,
    artwork: artObj ? mapArtwork(artObj) : row.artwork_id,
    amount: Number(row.amount),
    transactionId: row.transaction_id,
    paymentStatus: row.payment_status,
    createdAt: row.created_at,
  };
}

function getStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET || "artworks";
}

async function uploadArtworkImage(file) {
  if (!file || !file.buffer) {
    throw new Error("Invalid image file buffer");
  }

  const supabase = getSupabase();
  const bucket = getStorageBucket();
  const sanitized = (file.originalname || "artwork.jpg").replace(
    /[^a-zA-Z0-9.-]/g,
    "_"
  );
  const storagePath = `artworks/${Date.now()}-${sanitized}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype || "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data: publicData } = supabase.storage
    .from(bucket)
    .getPublicUrl(storagePath);

  return {
    imageUrl: publicData.publicUrl,
    storagePath,
  };
}

async function deleteArtworkImage(storagePath) {
  if (!storagePath) return;
  try {
    const supabase = getSupabase();
    const bucket = getStorageBucket();
    await supabase.storage.from(bucket).remove([storagePath]);
  } catch (err) {
    console.warn("Failed to delete image from Supabase Storage:", err.message);
  }
}

module.exports = {
  getSupabase,
  mapUser,
  mapArtwork,
  mapOrder,
  getStorageBucket,
  uploadArtworkImage,
  deleteArtworkImage,
};
