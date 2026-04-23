import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/database.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;

    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = 1
    `;

    const params = [];

    if (category) {
      query += " AND c.name = ?";
      params.push(category);
    }

    if (search) {
      query += " AND (p.name LIKE ? OR p.description LIKE ?)";
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += " ORDER BY p.created_at DESC";

    const [products] = await pool.execute(query, params);

    // Calculate discounted prices for products
    const now = new Date();
    const productsWithDiscount = products.map((product) => {
      let discountedPrice = product.price;
      let isDiscountActive = false;

      if (product.discount_percentage) {
        const startDate = product.discount_start_date ? new Date(product.discount_start_date) : null;
        const endDate = product.discount_end_date ? new Date(product.discount_end_date) : null;

        // Check if discount is active
        if ((!startDate || now >= startDate) && (!endDate || now <= endDate)) {
          isDiscountActive = true;
          discountedPrice = product.price * (1 - product.discount_percentage / 100);
          discountedPrice = Math.round(discountedPrice * 100) / 100; // Round to 2 decimal places
        }
      }

      return {
        ...product,
        discounted_price: isDiscountActive ? discountedPrice : null,
        is_discount_active: isDiscountActive,
      };
    });

    res.json({
      success: true,
      count: productsWithDiscount.length,
      data: productsWithDiscount,
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product with customizations
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await pool.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ? AND p.is_active = 1`,
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const product = products[0];

    // Get customizations for this product
    const [customizations] = await pool.execute(
      `SELECT 
        ct.id as type_id,
        ct.name as type_name,
        ct.display_name,
        ct.type,
        ct.is_required,
        co.id as option_id,
        co.name as option_name,
        co.price as option_price,
        co.is_default
       FROM product_customization_types pct
       JOIN customization_types ct ON pct.customization_type_id = ct.id
       LEFT JOIN customization_options co ON co.customization_type_id = ct.id
       WHERE pct.product_id = ?
       ORDER BY ct.id, co.id`,
      [id]
    );

    // Group customizations by type
    const customizationMap = {};
    customizations.forEach((row) => {
      if (!customizationMap[row.type_name]) {
        customizationMap[row.type_name] = {
          id: row.type_id,
          name: row.type_name,
          displayName: row.display_name,
          type: row.type,
          isRequired: row.is_required,
          options: [],
        };
      }

      if (row.option_id) {
        customizationMap[row.type_name].options.push({
          id: row.option_id,
          name: row.option_name,
          price: parseFloat(row.option_price),
          isDefault: row.is_default,
        });
      }
    });

    // Convert to array
    product.customizations = Object.values(customizationMap);

    // Calculate discounted price
    let discountedPrice = product.price;
    let isDiscountActive = false;

    if (product.discount_percentage) {
      const now = new Date();
      const startDate = product.discount_start_date ? new Date(product.discount_start_date) : null;
      const endDate = product.discount_end_date ? new Date(product.discount_end_date) : null;

      if ((!startDate || now >= startDate) && (!endDate || now <= endDate)) {
        isDiscountActive = true;
        discountedPrice = product.price * (1 - product.discount_percentage / 100);
        discountedPrice = Math.round(discountedPrice * 100) / 100;
      }
    }

    product.discounted_price = isDiscountActive ? discountedPrice : null;
    product.is_discount_active = isDiscountActive;

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/products
// @desc    Create product
// @access  Private/Admin
router.post(
  "/",
  protect,
  [
    body("name").notEmpty().withMessage("Product name is required"),
    body("category_id").isInt().withMessage("Valid category is required"),
    body("price").isFloat({ min: 0 }).withMessage("Valid price is required"),
    body("description").optional(),
    body("image").optional(),
    body("stock").optional().isInt({ min: 0 }),
    body("discount_percentage").optional().isFloat({ min: 0, max: 100 }).withMessage("Discount must be between 0 and 100"),
    body("discount_start_date").optional().isISO8601().withMessage("Invalid start date format"),
    body("discount_end_date").optional().isISO8601().withMessage("Invalid end date format"),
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

      const { name, category_id, description, price, image, stock, discount_percentage, discount_start_date, discount_end_date } = req.body;

      // Verify category exists
      const [categories] = await pool.execute(
        "SELECT id FROM categories WHERE id = ?",
        [category_id]
      );

      if (categories.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Category not found",
        });
      }

      const [result] = await pool.execute(
        `INSERT INTO products (name, category_id, description, price, image, stock, discount_percentage, discount_start_date, discount_end_date) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name,
          category_id,
          description || null,
          price,
          image || null,
          stock || 100,
          discount_percentage || null,
          discount_start_date || null,
          discount_end_date || null
        ]
      );

      const [newProduct] = await pool.execute(
        `SELECT p.*, c.name as category_name 
         FROM products p 
         JOIN categories c ON p.category_id = c.id 
         WHERE p.id = ?`,
        [result.insertId]
      );

      res.status(201).json({
        success: true,
        data: newProduct[0],
      });
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private/Admin
router.put(
  "/:id",
  protect,
  [
    body("name").optional().notEmpty(),
    body("category_id").optional().isInt(),
    body("price").optional().isFloat({ min: 0 }),
    body("stock").optional().isInt({ min: 0 }),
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
      const { name, category_id, description, price, image, stock, is_active, discount_percentage, discount_start_date, discount_end_date } = req.body;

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

      // Build update query dynamically
      const updates = [];
      const params = [];

      if (name !== undefined) {
        updates.push("name = ?");
        params.push(name);
      }
      if (category_id !== undefined) {
        updates.push("category_id = ?");
        params.push(category_id);
      }
      if (description !== undefined) {
        updates.push("description = ?");
        params.push(description);
      }
      if (price !== undefined) {
        updates.push("price = ?");
        params.push(price);
      }
      if (image !== undefined) {
        updates.push("image = ?");
        params.push(image);
      }
      if (stock !== undefined) {
        updates.push("stock = ?");
        params.push(stock);
      }
      if (is_active !== undefined) {
        updates.push("is_active = ?");
        params.push(is_active);
      }
      if (discount_percentage !== undefined) {
        updates.push("discount_percentage = ?");
        params.push(discount_percentage || null);
      }
      if (discount_start_date !== undefined) {
        updates.push("discount_start_date = ?");
        params.push(discount_start_date || null);
      }
      if (discount_end_date !== undefined) {
        updates.push("discount_end_date = ?");
        params.push(discount_end_date || null);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No fields to update",
        });
      }

      params.push(id);

      await pool.execute(
        `UPDATE products SET ${updates.join(", ")} WHERE id = ?`,
        params
      );

      const [updatedProduct] = await pool.execute(
        `SELECT p.*, c.name as category_name 
         FROM products p 
         JOIN categories c ON p.category_id = c.id 
         WHERE p.id = ?`,
        [id]
      );

      res.json({
        success: true,
        data: updatedProduct[0],
      });
    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private/Admin
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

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

    // Soft delete
    await pool.execute("UPDATE products SET is_active = 0 WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;

