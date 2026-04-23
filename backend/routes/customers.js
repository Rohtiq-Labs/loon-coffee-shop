import express from "express";
import pool from "../config/database.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/customers
// @desc    Get all customers
// @access  Private/Admin
router.get("/", protect, async (req, res) => {
  try {
    const { search } = req.query;
    const limitValue = parseInt(req.query.limit, 10);
    const offsetValue = parseInt(req.query.offset, 10);
    const limit = isNaN(limitValue) ? 100 : Math.max(1, limitValue);
    const offset = isNaN(offsetValue) ? 0 : Math.max(0, offsetValue);

    let query = `
      SELECT c.*,
        COUNT(o.id) as total_orders,
        MAX(o.created_at) as last_order_date
      FROM customers c
      LEFT JOIN orders o ON c.id = o.customer_id
    `;

    const params = [];

    if (search) {
      query +=
        " WHERE c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?";
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` GROUP BY c.id ORDER BY last_order_date DESC LIMIT ${limit} OFFSET ${offset}`;

    const [customers] = await pool.execute(query, params);

    res.json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/customers/:id
// @desc    Get single customer with order history
// @access  Private/Admin
router.get("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [customers] = await pool.execute(
      "SELECT * FROM customers WHERE id = ?",
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const customer = customers[0];

    // Get customer orders
    const [orders] = await pool.execute(
      "SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC",
      [id]
    );

    // Get order items for each order
    for (const order of orders) {
      const [items] = await pool.execute(
        "SELECT * FROM order_items WHERE order_id = ?",
        [order.id]
      );
      order.items = items;
    }

    customer.orders = orders;
    customer.total_orders = orders.length;

    res.json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error("Get customer error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

export default router;

