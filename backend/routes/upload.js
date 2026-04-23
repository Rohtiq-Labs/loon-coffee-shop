import express from "express";
import { protect } from "../middleware/auth.js";
import { uploadSingle } from "../middleware/upload.js";
import path from "path";

const router = express.Router();

// @route   POST /api/upload/image
// @desc    Upload image
// @access  Private/Admin
router.post("/image", protect, (req, res) => {
  uploadSingle(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const apiBaseUrl = process.env.API_BASE_URL || "http://api.looncoffee.rohtiqlabs.com";
    const fileUrl = `${apiBaseUrl}/uploads/${req.file.filename}`;

    res.json({
      success: true,
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
      },
    });
  });
});

export default router;

