const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware, scopeToShowroom } = require('../middleware/auth');

// GET /api/customers
router.get('/', authMiddleware, scopeToShowroom, async (req, res) => {
  try {
    const { search } = req.query;
    const sid = req.scopedShowroomId;

    // For manager/staff: only show customers who have an order at their showroom
     // Use the same `cust` alias in both branches so later search filters can
     // reference `cust.full_name`, `cust.phone`, etc. without SQL errors.
     let query = sid
      ? `SELECT DISTINCT cust.* FROM customers cust
        INNER JOIN orders o ON o.customer_id = cust.id AND o.showroom_id = ?
        WHERE 1=1`
      : `SELECT cust.* FROM customers cust WHERE 1=1`;

    const params = sid ? [sid] : [];

    if (search) {
      query += ' AND (cust.full_name LIKE ? OR cust.phone LIKE ? OR cust.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY cust.created_at DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/customers/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Customer not found' });

    const [orders] = await pool.query(
      `SELECT o.*, c.model, c.variant, s.name AS showroom_name
       FROM orders o
       LEFT JOIN cars c ON o.car_id = c.id
       LEFT JOIN showrooms s ON o.showroom_id = s.id
       WHERE o.customer_id = ? ORDER BY o.created_at DESC`,
      [req.params.id]
    );

    res.json({ success: true, data: { ...rows[0], orders } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/customers
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { full_name, phone, email, address, city, id_card, date_of_birth, gender, customer_type, company_name, tax_code, notes } = req.body;
    const [result] = await pool.query(
      'INSERT INTO customers (full_name, phone, email, address, city, id_card, date_of_birth, gender, customer_type, company_name, tax_code, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [full_name, phone, email, address, city, id_card, date_of_birth, gender, customer_type, company_name, tax_code, notes]
    );
    res.status(201).json({ success: true, message: 'Customer created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/customers/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { full_name, phone, email, address, city, id_card, date_of_birth, gender, customer_type, company_name, tax_code, notes } = req.body;
    await pool.query(
      'UPDATE customers SET full_name=?, phone=?, email=?, address=?, city=?, id_card=?, date_of_birth=?, gender=?, customer_type=?, company_name=?, tax_code=?, notes=? WHERE id=?',
      [full_name, phone, email, address, city, id_card, date_of_birth, gender, customer_type, company_name, tax_code, notes, req.params.id]
    );
    res.json({ success: true, message: 'Customer updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
