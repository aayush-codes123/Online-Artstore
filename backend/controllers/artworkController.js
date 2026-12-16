const {
  getSupabase,
  mapArtwork,
  uploadArtworkImage,
  deleteArtworkImage,
} = require("../config/supabase");

const createArtwork = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      label,
      status,
      paperQuality,
      brushType,
      strokeCount,
    } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const { imageUrl, storagePath } = await uploadArtworkImage(req.file);

    const supabase = getSupabase();
    const { data: saved, error } = await supabase
      .from("artworks")
      .insert({
        title,
        description,
        price: Number(price),
        label,
        status: status || "Available",
        verification_status: "Pending",
        details: {
          paperQuality,
          brushType,
          strokeCount,
        },
        image_url: imageUrl,
        storage_path: storagePath,
        seller_id: req.user.id,
      })
      .select("*")
      .single();

    if (error) throw error;

    res.status(201).json(mapArtwork(saved));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyArtworks = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("artworks")
      .select("*")
      .eq("seller_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json((data || []).map((row) => mapArtwork(row)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteArtwork = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: artwork, error: findError } = await supabase
      .from("artworks")
      .select("id, storage_path, cloudinary_public_id")
      .eq("id", req.params.id)
      .eq("seller_id", req.user.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!artwork) {
      return res
        .status(404)
        .json({ message: "Artwork not found or not authorized" });
    }

    const pathToDelete = artwork.storage_path || artwork.cloudinary_public_id;
    if (pathToDelete) {
      await deleteArtworkImage(pathToDelete);
    }

    const { error: deleteError } = await supabase
      .from("artworks")
      .delete()
      .eq("id", artwork.id);

    if (deleteError) throw deleteError;

    res.json({ message: "Artwork deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateArtwork = async (req, res) => {
  try {
    const updateData = { updated_at: new Date().toISOString() };
    const { title, description, price, label, status, details } = req.body;

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = Number(price);
    if (label !== undefined) updateData.label = label;
    if (status !== undefined) updateData.status = status;
    if (details !== undefined) updateData.details = details;

    if (req.file) {
      const { imageUrl, storagePath } = await uploadArtworkImage(req.file);
      updateData.image_url = imageUrl;
      updateData.storage_path = storagePath;
    }

    const supabase = getSupabase();
    const { data: updated, error } = await supabase
      .from("artworks")
      .update(updateData)
      .eq("id", req.params.id)
      .eq("seller_id", req.user.id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res
        .status(404)
        .json({ message: "Artwork not found or not authorized" });
    }

    res.json(mapArtwork(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllArtworksPublic = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("artworks")
      .select("*, seller:users!seller_id(id, full_name, username)")
      .eq("verification_status", "Approved")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json((data || []).map((row) => mapArtwork(row)));
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching artworks" });
  }
};

const getArtworkById = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data: artwork, error } = await supabase
      .from("artworks")
      .select("*, seller:users!seller_id(id, full_name, username)")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!artwork) {
      return res.status(404).json({ message: "Artwork not found" });
    }

    const nextViews = (artwork.views || 0) + 1;
    await supabase
      .from("artworks")
      .update({ views: nextViews })
      .eq("id", artwork.id);

    artwork.views = nextViews;
    res.json(mapArtwork(artwork));
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createArtwork,
  getMyArtworks,
  deleteArtwork,
  updateArtwork,
  getAllArtworksPublic,
  getArtworkById,
};
