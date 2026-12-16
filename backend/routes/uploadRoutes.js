const express = require('express');
const router = express.Router();
const { upload } = require('../middleware/multer');
const auth = require('../middleware/authMiddleware');
const {
  getStorageConfig,
  uploadImage,
  deleteImage,
} = require('../controllers/uploadController');

const handleUploadField = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return next(err);
    if (req.file) return next();
    upload.single('file')(req, res, next);
  });
};

router.get('/config', getStorageConfig);
router.get('/status', getStorageConfig);
router.post('/upload', auth, handleUploadField, uploadImage);
router.post('/delete', auth, deleteImage);

module.exports = router;
