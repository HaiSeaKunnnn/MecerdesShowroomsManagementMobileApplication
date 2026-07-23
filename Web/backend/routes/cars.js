const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware, scopeToShowroom } = require('../middleware/auth');

const CAR_SELECT = `
  SELECT
    c.id, c.color, c.vin, c.import_price, c.status, c.mileage, c.car_model_id,
    c.created_at, c.updated_at,
    cm.model, cm.variant, cm.year, cm.engine_type, cm.transmission, cm.fuel_type,
    cm.base_price AS price, cm.description, cm.image_url,
    si.showroom_id,
    s.name AS showroom_name, s.city
  FROM cars c
  JOIN car_models cm ON c.car_model_id = cm.id
  LEFT JOIN showroom_inventory si ON si.car_id = c.id
  LEFT JOIN showrooms s ON si.showroom_id = s.id
`;

// GET /api/cars
router.get('/', authMiddleware, scopeToShowroom, async (req, res) => {
  try {
    const { status, model } = req.query;
    const sid = req.scopedShowroomId; // from JWT scope, not client
    let query = CAR_SELECT + ' WHERE 1=1';
    const params = [];

    if (sid) { query += ' AND si.showroom_id = ?'; params.push(sid); }
    if (status) { query += ' AND c.status = ?'; params.push(status); }
    if (model) { query += ' AND cm.model LIKE ?'; params.push(`%${model}%`); }

    query += ' ORDER BY c.created_at DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/cars/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(CAR_SELECT + ' WHERE c.id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Car not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/cars
router.post('/', authMiddleware, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { model, variant, year, color, vin, engine_type, transmission, fuel_type,
            price, import_price, showroom_id, status, description, image_url, mileage } = req.body;
    const base_price = price;

    // Find or create car_model
    let car_model_id;
    const [existing] = await conn.query(
      'SELECT id FROM car_models WHERE model = ? AND IFNULL(variant,\'\') = IFNULL(?,\'\') AND year = ?',
      [model, variant || null, year]
    );
    if (existing.length > 0) {
      car_model_id = existing[0].id;
      await conn.query(
        'UPDATE car_models SET engine_type=?, transmission=?, fuel_type=?, base_price=?, description=?, image_url=? WHERE id=?',
        [engine_type, transmission || 'automatic', fuel_type || 'petrol', base_price, description, image_url || null, car_model_id]
      );
    } else {
      const [modelResult] = await conn.query(
        'INSERT INTO car_models (model, variant, year, engine_type, transmission, fuel_type, base_price, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [model, variant || null, year, engine_type, transmission || 'automatic', fuel_type || 'petrol', base_price, description, image_url || null]
      );
      car_model_id = modelResult.insertId;
    }

    // Insert physical car
    const [carResult] = await conn.query(
      'INSERT INTO cars (car_model_id, color, vin, import_price, status, mileage) VALUES (?, ?, ?, ?, ?, ?)',
      [car_model_id, color, vin, import_price || null, status || 'available', mileage || 0]
    );
    const car_id = carResult.insertId;

    // Insert showroom_inventory
    if (showroom_id) {
      await conn.query(
        'INSERT INTO showroom_inventory (showroom_id, car_id, entry_date) VALUES (?, ?, NOW())',
        [showroom_id, car_id]
      );
    }

    await conn.commit();
    res.status(201).json({ success: true, message: 'Car added', id: car_id });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'VIN already exists' });
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    conn.release();
  }
});

// PUT /api/cars/:id
router.put('/:id', authMiddleware, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { model, variant, year, color, vin, engine_type, transmission, fuel_type,
            price, import_price, showroom_id, status, description, image_url, mileage } = req.body;
    const base_price = price;

    const [cars] = await conn.query('SELECT car_model_id FROM cars WHERE id = ?', [req.params.id]);
    if (cars.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Car not found' });
    }
    const car_model_id = cars[0].car_model_id;

    // Update car_models
    await conn.query(
      'UPDATE car_models SET model=?, variant=?, year=?, engine_type=?, transmission=?, fuel_type=?, base_price=?, description=?, image_url=? WHERE id=?',
      [model, variant, year, engine_type, transmission, fuel_type, base_price, description, image_url || null, car_model_id]
    );

    // Update physical car
    await conn.query(
      'UPDATE cars SET color=?, vin=?, import_price=?, status=?, mileage=? WHERE id=?',
      [color, vin, import_price || null, status, mileage || 0, req.params.id]
    );

    // Update showroom_inventory
    if (showroom_id) {
      const [inv] = await conn.query('SELECT id FROM showroom_inventory WHERE car_id = ?', [req.params.id]);
      if (inv.length > 0) {
        await conn.query('UPDATE showroom_inventory SET showroom_id=? WHERE car_id=?', [showroom_id, req.params.id]);
      } else {
        await conn.query(
          'INSERT INTO showroom_inventory (showroom_id, car_id, entry_date) VALUES (?, ?, NOW())',
          [showroom_id, req.params.id]
        );
      }
    }

    await conn.commit();
    res.json({ success: true, message: 'Car updated' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  } finally {
    conn.release();
  }
});

// DELETE /api/cars/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM showroom_inventory WHERE car_id = ?', [req.params.id]);
    await pool.query('DELETE FROM cars WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Car deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
