const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware, scopeToShowroom, managerOrAbove } = require('../middleware/auth');

// GET /api/employees
router.get('/', authMiddleware, scopeToShowroom, async (req, res) => {
  try {
    const { department, status } = req.query;
    const sid = req.scopedShowroomId;
    let query = `
      SELECT e.*, s.name AS showroom_name
      FROM employees e
      LEFT JOIN showrooms s ON e.showroom_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (sid) { query += ' AND e.showroom_id = ?'; params.push(sid); }
    if (department) { query += ' AND e.department = ?'; params.push(department); }
    if (status) { query += ' AND e.status = ?'; params.push(status); }

    query += ' ORDER BY e.created_at DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/employees/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT e.*, s.name AS showroom_name FROM employees e LEFT JOIN showrooms s ON e.showroom_id = s.id WHERE e.id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/employees
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { full_name, phone, email, address, id_card, date_of_birth, gender, position, department, showroom_id, salary, hire_date, status } = req.body;
    const [result] = await pool.query(
      'INSERT INTO employees (full_name, phone, email, address, id_card, date_of_birth, gender, position, department, showroom_id, salary, hire_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [full_name, phone, email, address, id_card, date_of_birth, gender, position, department, showroom_id, salary, hire_date, status || 'active']
    );
    res.status(201).json({ success: true, message: 'Employee created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/employees/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { full_name, phone, email, address, id_card, date_of_birth, gender, position, department, showroom_id, salary, hire_date, status } = req.body;
    await pool.query(
      'UPDATE employees SET full_name=?, phone=?, email=?, address=?, id_card=?, date_of_birth=?, gender=?, position=?, department=?, showroom_id=?, salary=?, hire_date=?, status=? WHERE id=?',
      [full_name, phone, email, address, id_card, date_of_birth, gender, position, department, showroom_id, salary, hire_date, status, req.params.id]
    );
    res.json({ success: true, message: 'Employee updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/employees/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM employees WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
