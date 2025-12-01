import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/database.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/customizations/types
// @desc    Get all customization types
// @access  Private/Admin
router.get("/types", protect, async (req, res) => {
  try {
    const [types] = await pool.execute(
      "SELECT * FROM customization_types ORDER BY name"
    );

    res.json({
      success: true,
      data: types,
    });
  } catch (error) {
    console.error("Get customization types error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/customizations/types/:id/options
// @desc    Get options for a customization type
// @access  Private/Admin
router.get("/types/:id/options", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const [options] = await pool.execute(
      "SELECT * FROM customization_options WHERE customization_type_id = ? ORDER BY is_default DESC, name",
      [id]
    );

    res.json({
      success: true,
      data: options,
    });
  } catch (error) {
    console.error("Get customization options error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/customizations/products/:id
// @desc    Get customizations for a product
// @access  Private/Admin
router.get("/products/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [customizations] = await pool.execute(
      `SELECT 
        ct.id as type_id,
        ct.name as type_name,
        ct.display_name,
        ct.type,
        ct.is_required
       FROM product_customization_types pct
       JOIN customization_types ct ON pct.customization_type_id = ct.id
       WHERE pct.product_id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: customizations,
    });
  } catch (error) {
    console.error("Get product customizations error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/customizations/products/:id
// @desc    Add customization types to a product
// @access  Private/Admin
router.post(
  "/products/:id",
  protect,
  [
    body("customization_type_ids")
      .isArray()
      .withMessage("customization_type_ids must be an array"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: errors.array(),
        });
      }

      const { id } = req.params;
      const { customization_type_ids } = req.body;

      // Check if product exists
      const [products] = await pool.execute(
        "SELECT id FROM products WHERE id = ?",
        [id]
      );

      if (products.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // Remove existing customizations
      await pool.execute(
        "DELETE FROM product_customization_types WHERE product_id = ?",
        [id]
      );

      // Add new customizations
      if (Array.isArray(customization_type_ids) && customization_type_ids.length > 0) {
        const values = customization_type_ids.map((typeId) => [id, typeId]);
        const placeholders = values.map(() => "(?, ?)").join(", ");
        const flatValues = values.flat();

        await pool.execute(
          `INSERT INTO product_customization_types (product_id, customization_type_id) VALUES ${placeholders}`,
          flatValues
        );
      }

      res.json({
        success: true,
        message: "Product customizations updated successfully",
      });
    } catch (error) {
      console.error("Update product customizations error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

export default router;

