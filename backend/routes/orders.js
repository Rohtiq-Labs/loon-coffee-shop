import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/database.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
};

// @route   GET /api/orders
// @desc    Get all orders
// @access  Private/Admin
router.get("/", protect, async (req, res) => {
  try {
    const { status } = req.query;
    const limitValue = parseInt(req.query.limit, 10);
    const offsetValue = parseInt(req.query.offset, 10);
    const limit = isNaN(limitValue) ? 100 : Math.max(1, limitValue);
    const offset = isNaN(offsetValue) ? 0 : Math.max(0, offsetValue);

    let query = `
      SELECT o.*, 
        COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;

    const params = [];

    if (status) {
      query += " WHERE o.status = ?";
      params.push(status);
    }

    query += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [orders] = await pool.execute(query, params);

    // Get order items for each order
    for (const order of orders) {
      const [items] = await pool.execute(
        "SELECT * FROM order_items WHERE order_id = ?",
        [order.id]
      );
      order.items = items;
    }

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/orders/stats
// @desc    Get order statistics
// @access  Private/Admin
router.get("/stats", protect, async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_orders,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_orders,
        SUM(CASE WHEN status = 'Completed' THEN total ELSE 0 END) as total_revenue
      FROM orders
    `);

    res.json({
      success: true,
      data: stats[0] || {
        total_orders: 0,
        pending_orders: 0,
        completed_orders: 0,
        total_revenue: 0,
      },
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private/Admin
router.get("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [orders] = await pool.execute("SELECT * FROM orders WHERE id = ?", [
      id,
    ]);

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    // Get order items
    const [items] = await pool.execute(
      "SELECT * FROM order_items WHERE order_id = ?",
      [id]
    );

    order.items = items;

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   POST /api/orders
// @desc    Create order
// @access  Public
router.post(
  "/",
  [
    body("customer_name").notEmpty().withMessage("Customer name is required"),
    body("customer_phone").notEmpty().withMessage("Phone is required"),
    body("customer_address").notEmpty().withMessage("Address is required"),
    body("items").isArray({ min: 1 }).withMessage("At least one item is required"),
    body("items.*.product_id").isInt().withMessage("Valid product ID is required"),
    body("items.*.quantity").isInt({ min: 1 }).withMessage("Valid quantity is required"),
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

      const {
        customer_name,
        customer_email,
        customer_phone,
        customer_address,
        items,
        notes,
        payment_method = "Cash on Delivery",
      } = req.body;

      const connection = await pool.getConnection();
      await connection.beginTransaction();

      try {
        // Verify products and calculate total
        let total = 0;
        const orderItemsData = [];

        for (const item of items) {
          const [products] = await connection.execute(
            "SELECT id, name, price, stock FROM products WHERE id = ? AND is_active = 1",
            [item.product_id]
          );

          if (products.length === 0) {
            throw new Error(`Product ${item.product_id} not found`);
          }

          const product = products[0];

          if (product.stock < item.quantity) {
            throw new Error(`Insufficient stock for ${product.name}`);
          }

          const subtotal = product.price * item.quantity;
          total += subtotal;

          orderItemsData.push({
            product_id: product.id,
            product_name: product.name,
            quantity: item.quantity,
            price: product.price,
            subtotal,
          });
        }

        // Create or get customer
        let customerId = null;
        if (customer_email) {
          const [customers] = await connection.execute(
            "SELECT id FROM customers WHERE email = ? OR phone = ?",
            [customer_email, customer_phone]
          );

          if (customers.length > 0) {
            customerId = customers[0].id;
            // Update customer info
            await connection.execute(
              "UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?",
              [customer_name, customer_email, customer_phone, customer_address, customerId]
            );
          } else {
            const [customerResult] = await connection.execute(
              "INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)",
              [customer_name, customer_email, customer_phone, customer_address]
            );
            customerId = customerResult.insertId;
          }
        }

        // Create order
        const orderNumber = generateOrderNumber();
        const [orderResult] = await connection.execute(
          `INSERT INTO orders 
           (order_number, customer_id, customer_name, customer_phone, customer_address, customer_email, total, payment_method, notes) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderNumber,
            customerId,
            customer_name,
            customer_phone,
            customer_address,
            customer_email || null,
            total,
            payment_method,
            notes || null,
          ]
        );

        const orderId = orderResult.insertId;

        // Create order items and update stock
        for (const itemData of orderItemsData) {
          await connection.execute(
            `INSERT INTO order_items 
             (order_id, product_id, product_name, quantity, price, subtotal) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              orderId,
              itemData.product_id,
              itemData.product_name,
              itemData.quantity,
              itemData.price,
              itemData.subtotal,
            ]
          );

          // Update product stock
          await connection.execute(
            "UPDATE products SET stock = stock - ? WHERE id = ?",
            [itemData.quantity, itemData.product_id]
          );
        }

        await connection.commit();

        // Get complete order
        const [orders] = await pool.execute(
          "SELECT * FROM orders WHERE id = ?",
          [orderId]
        );
        const order = orders[0];

        const [orderItems] = await pool.execute(
          "SELECT * FROM order_items WHERE order_id = ?",
          [orderId]
        );
        order.items = orderItems;

        res.status(201).json({
          success: true,
          data: order,
        });
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error("Create order error:", error);
      res.status(400).json({
        success: false,
        message: error.message || "Failed to create order",
      });
    }
  }
);

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private/Admin
router.put(
  "/:id/status",
  protect,
  [body("status").isIn(["Pending", "Processing", "Completed", "Cancelled"])],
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
      const { status } = req.body;

      const [orders] = await pool.execute("SELECT id FROM orders WHERE id = ?", [
        id,
      ]);

      if (orders.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [
        status,
        id,
      ]);

      const [updatedOrder] = await pool.execute(
        "SELECT * FROM orders WHERE id = ?",
        [id]
      );

      res.json({
        success: true,
        data: updatedOrder[0],
      });
    } catch (error) {
      console.error("Update order status error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

export default router;

