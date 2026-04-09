const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { upload, cloudinary } = require('../config/cloudinary');
const asyncHandler = require('express-async-handler');

// @desc    Upload image to Cloudinary
// @route   POST /api/upload
// @access  Admin
router.post(
  '/',
  protect,
  admin,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error('No file uploaded');
    }
    res.json({
      success: true,
      url: req.file.path,
      public_id: req.file.filename,
    });
  })
);

// @desc    Delete image from Cloudinary
// @route   DELETE /api/upload/:public_id
// @access  Admin
router.delete(
  '/:public_id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const result = await cloudinary.uploader.destroy(req.params.public_id);
    res.json({ success: true, result });
  })
);

module.exports = router;
