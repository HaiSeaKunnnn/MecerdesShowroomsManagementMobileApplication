const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware, scopeToShowroom, managerOrAbove } = require('../middleware/auth');

// GET /api/orders
router.get('/', authMiddleware, scopeToShowroom, async (req, res) => {
  try {
    const { status, payment_status, customer_id } = req.query;
    const sid = req.scopedShowroomId; // enforced by JWT, not client
    let query = `
      SELECT o.*,
        cust.full_name AS customer_name, cust.phone AS customer_phone,
        cm.model AS car_model, cm.variant AS car_variant, c.color AS car_color,
        e.full_name AS employee_name,
        s.name AS showroom_name, s.address AS showroom_address
      FROM orders o
      LEFT JOIN customers cust ON o.customer_id = cust.id
      LEFT JOIN cars c ON o.car_id = c.id
      LEFT JOIN car_models cm ON c.car_model_id = cm.id
      LEFT JOIN employees e ON o.employee_id = e.id
      LEFT JOIN showrooms s ON o.showroom_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (sid) { query += ' AND o.showroom_id = ?'; params.push(sid); }
    if (customer_id) { query += ' AND o.customer_id = ?'; params.push(customer_id); }
    if (status) { query += ' AND o.status = ?'; params.push(status); }
    if (payment_status) { query += ' AND o.payment_status = ?'; params.push(payment_status); }

    query += ' ORDER BY o.created_at DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/orders
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { customer_id, car_id, employee_id, showroom_id, sale_price, discount, payment_method, order_date, delivery_date, notes } = req.body;

    // Validate required numeric fields
    const parsedSalePrice = parseFloat(sale_price);
    const parsedDiscount = parseFloat(discount || 0);
    if (isNaN(parsedSalePrice) || parsedSalePrice <= 0) {
      return res.status(400).json({ success: false, message: 'sale_price phải là số dương' });
    }
    if (isNaN(parsedDiscount) || parsedDiscount < 0) {
      return res.status(400).json({ success: false, message: 'discount không hợp lệ' });
    }

    // Always calculate final_price on server: final_price = sale_price - discount
    const computedFinalPrice = Math.max(0, parsedSalePrice - parsedDiscount);

    // Generate order code
    const date = new Date();
    const code = `MB-${date.getFullYear()}-${String(date.getTime()).slice(-6)}`;

    const [result] = await pool.query(
      'INSERT INTO orders (order_code, customer_id, car_id, employee_id, showroom_id, sale_price, discount, final_price, payment_method, order_date, delivery_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [code, customer_id, car_id, employee_id, showroom_id, parsedSalePrice, parsedDiscount, computedFinalPrice, payment_method, order_date, delivery_date, notes]
    );

    // Update car status to 'reserved'
    await pool.query("UPDATE cars SET status = 'reserved' WHERE id = ?", [car_id]);

    res.status(201).json({ success: true, message: 'Order created', id: result.insertId, order_code: code });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/orders/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, payment_status, delivery_date, notes } = req.body;

    await pool.query(
      'UPDATE orders SET status=?, payment_status=?, delivery_date=?, notes=? WHERE id=?',
      [status, payment_status, delivery_date, notes, req.params.id]
    );

    // If delivered, update car status to 'sold'
    if (status === 'delivered') {
      const [order] = await pool.query('SELECT car_id FROM orders WHERE id = ?', [req.params.id]);
      if (order.length > 0) {
        await pool.query("UPDATE cars SET status = 'sold' WHERE id = ?", [order[0].car_id]);
      }
    }

    res.json({ success: true, message: 'Order updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders/stats/summary
router.get('/stats/summary', authMiddleware, async (req, res) => {
  try {
    const [revenue] = await pool.query(`
      SELECT 
        showroom_id,
        s.name AS showroom_name,
        COUNT(*) AS total_orders,
        SUM(final_price) AS total_revenue,
        MONTH(order_date) AS month,
        YEAR(order_date) AS year
      FROM orders o
      LEFT JOIN showrooms s ON o.showroom_id = s.id
      WHERE o.status != 'cancelled'
      GROUP BY showroom_id, MONTH(order_date), YEAR(order_date)
      ORDER BY year DESC, month DESC
    `);
    res.json({ success: true, data: revenue });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/orders/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.*,
        cust.full_name AS customer_name, cust.phone AS customer_phone, cust.email AS customer_email,
        cm.model AS car_model, cm.variant AS car_variant, c.color AS car_color, c.vin,
        e.full_name AS employee_name,
        s.name AS showroom_name, s.address AS showroom_address
      FROM orders o
      LEFT JOIN customers cust ON o.customer_id = cust.id
      LEFT JOIN cars c ON o.car_id = c.id
      LEFT JOIN car_models cm ON c.car_model_id = cm.id
      LEFT JOIN employees e ON o.employee_id = e.id
      LEFT JOIN showrooms s ON o.showroom_id = s.id
      WHERE o.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
