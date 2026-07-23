const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

// GET /api/showrooms
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*,
        mgr.full_name AS manager_name,
        (SELECT COUNT(*) FROM showroom_inventory si JOIN cars c ON si.car_id = c.id
          WHERE si.showroom_id = s.id AND c.status = 'available') AS available_cars,
        (SELECT COUNT(*) FROM employees e WHERE e.showroom_id = s.id AND e.status = 'active') AS total_employees,
        (SELECT COUNT(*) FROM orders o WHERE o.showroom_id = s.id) AS total_orders
      FROM showrooms s
      LEFT JOIN employees mgr ON s.manager_employee_id = mgr.id
      ORDER BY s.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/showrooms/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, mgr.full_name AS manager_name
       FROM showrooms s
       LEFT JOIN employees mgr ON s.manager_employee_id = mgr.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Showroom not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/showrooms
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, address, city, province, phone, email, manager_employee_id, established_date, area_sqm, capacity } = req.body;
    const [result] = await pool.query(
      'INSERT INTO showrooms (name, address, city, province, phone, email, manager_employee_id, established_date, area_sqm, capacity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, address, city, province, phone, email, manager_employee_id || null, established_date, area_sqm, capacity]
    );
    res.status(201).json({ success: true, message: 'Showroom created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/showrooms/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, address, city, province, phone, email, manager_employee_id, established_date, area_sqm, capacity, status } = req.body;
    await pool.query(
      'UPDATE showrooms SET name=?, address=?, city=?, province=?, phone=?, email=?, manager_employee_id=?, established_date=?, area_sqm=?, capacity=?, status=? WHERE id=?',
      [name, address, city, province, phone, email, manager_employee_id || null, established_date, area_sqm, capacity, status, req.params.id]
    );
    res.json({ success: true, message: 'Showroom updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/showrooms/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM showrooms WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Showroom deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
