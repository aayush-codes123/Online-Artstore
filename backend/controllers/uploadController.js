const {
  getStorageBucket,
  uploadArtworkImage,
  deleteArtworkImage,
} = require("../config/supabase");

const getStorageConfig = async (req, res) => {
  const configured = Boolean(
    process.env.SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.SUPABASE_SECRET_KEY ||
        process.env.SUPABASE_KEY)
  );
  return res.json({
    configured,
    bucket: getStorageBucket(),
    message: configured
      ? "Supabase Storage is ready and configured."
      : "Supabase credentials are not set in .env.",
  });
};

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image file provided" });
    }

    const { imageUrl, storagePath } = await uploadArtworkImage(req.file);

    return res.status(200).json({
      success: true,
      url: imageUrl,
      secure_url: imageUrl,
      storagePath,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (error) {
    console.error("Upload image error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload image to Supabase Storage",
      error: error.message,
    });
  }
};

const deleteImage = async (req, res) => {
  try {
    const storagePath = req.params.path || req.body?.storagePath;
    if (!storagePath) {
      return res
        .status(400)
        .json({ success: false, message: "storagePath is required" });
    }

    await deleteArtworkImage(storagePath);
    return res.json({
      success: true,
      message: "Image deleted from Supabase Storage successfully",
    });
  } catch (error) {
    console.error("Delete image error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete image from Supabase Storage",
      error: error.message,
    });
  }
};

module.exports = {
  getStorageConfig,
  uploadImage,
  deleteImage,
};
