import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/database.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get("/", async (req, res) => {
  try {
    const [categories] = await pool.execute(
      "SELECT * FROM categories ORDER BY name ASC"
    );

    res.json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/categories
// @desc    Create category
// @access  Private/Admin
router.post(
  "/",
  protect,
  [body("name").notEmpty().withMessage("Category name is required")],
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

      const { name } = req.body;

      // Check if category already exists
      const [existing] = await pool.execute(
        "SELECT id FROM categories WHERE name = ?",
        [name]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Category already exists",
        });
      }

      const [result] = await pool.execute(
        "INSERT INTO categories (name) VALUES (?)",
        [name]
      );

      const [newCategory] = await pool.execute(
        "SELECT * FROM categories WHERE id = ?",
        [result.insertId]
      );

      res.status(201).json({
        success: true,
        data: newCategory[0],
      });
    } catch (error) {
      console.error("Create category error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private/Admin
router.put(
  "/:id",
  protect,
  [body("name").notEmpty().withMessage("Category name is required")],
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
      const { name } = req.body;

      // Check if category exists
      const [categories] = await pool.execute(
        "SELECT id FROM categories WHERE id = ?",
        [id]
      );

      if (categories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      // Check if name is already taken
      const [existing] = await pool.execute(
        "SELECT id FROM categories WHERE name = ? AND id != ?",
        [name, id]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Category name already exists",
        });
      }

      await pool.execute("UPDATE categories SET name = ? WHERE id = ?", [
        name,
        id,
      ]);

      const [updatedCategory] = await pool.execute(
        "SELECT * FROM categories WHERE id = ?",
        [id]
      );

      res.json({
        success: true,
        data: updatedCategory[0],
      });
    } catch (error) {
      console.error("Update category error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private/Admin
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const [categories] = await pool.execute(
      "SELECT id FROM categories WHERE id = ?",
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Check if category is used by products
    const [products] = await pool.execute(
      "SELECT id FROM products WHERE category_id = ? LIMIT 1",
      [id]
    );

    if (products.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category. Products are using this category.",
      });
    }

    await pool.execute("DELETE FROM categories WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;

