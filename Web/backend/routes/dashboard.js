const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authMiddleware, scopeToShowroom, requireRole } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const NodeCache = require('node-cache');

// Cache predictions for 5 minutes (TTL = 300s)
const predictionCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

const ML_SCRIPT_PATH = path.join(__dirname, '..', 'ml', 'linear_revenue_model.py');

function jsLinearRegression(series) {
  if (!Array.isArray(series) || series.length < 2) {
    return { revenue: 0, method: 'js_linear_regression_fallback' };
  }

  const ys = series.map((p) => Number(p.revenue || 0));
  const n = ys.length;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i++) {
    const x = i + 1;
    const y = ys[i];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }

  const denom = (n * sumXX) - (sumX * sumX);
  if (denom === 0) {
    return { revenue: Math.max(0, Math.round(ys[n - 1])), method: 'js_linear_regression_fallback' };
  }

  const a = ((n * sumXY) - (sumX * sumY)) / denom;
  const b = (sumY - (a * sumX)) / n;
  const pred = (a * (n + 1)) + b;

  return {
    revenue: Math.max(0, Math.round(pred)),
    method: 'js_linear_regression_fallback',
  };
}

function predictWithPythonSklearn(series) {
  if (!Array.isArray(series) || series.length < 2) {
    return { revenue: 0, method: 'python_sklearn_linear_regression' };
  }

  if (!fs.existsSync(ML_SCRIPT_PATH)) {
    return jsLinearRegression(series);
  }

  const payload = JSON.stringify(series.map((p) => Number(p.revenue || 0)));
  const cmdArgs = [ML_SCRIPT_PATH, '--series', payload];

  const pyCommands = ['python', 'py'];
  for (const cmd of pyCommands) {
    const result = spawnSync(cmd, cmd === 'py' ? ['-3', ...cmdArgs] : cmdArgs, {
      encoding: 'utf8',
      timeout: 5000,
    });

    if (result.error || result.status !== 0) {
      continue;
    }

    try {
      const parsed = JSON.parse(result.stdout || '{}');
      const revenue = Number(parsed.predicted_revenue || 0);
      return {
        revenue: Math.max(0, Math.round(revenue)),
        method: 'python_sklearn_linear_regression',
        slope: Number(parsed.slope || 0),
        intercept: Number(parsed.intercept || 0),
        r2: Number(parsed.r2 || 0),
      };
    } catch (e) {
      // Keep trying/fallback below.
    }
  }

  return jsLinearRegression(series);
}

// GET /api/dashboard/stats
// Staff cannot see dashboard stats
router.get('/stats', authMiddleware, requireRole('admin', 'manager', 'ceo'), scopeToShowroom, async (req, res) => {
  try {
    const sid = req.scopedShowroomId; // null = admin sees all
    const sidParam = sid ? [sid] : [];
    const sidFilter = sid ? ' AND showroom_id = ?' : '';

    const [[latestOrder]] = await pool.query(
      `SELECT MAX(order_date) AS latest FROM orders WHERE status != 'cancelled'${sidFilter}`,
      sidParam
    );
    const baseDate = latestOrder && latestOrder.latest ? new Date(latestOrder.latest) : new Date();
    const queryYear = parseInt(req.query.year, 10);
    const queryMonth = parseInt(req.query.month, 10);
    const selectedYear = Number.isInteger(queryYear) && queryYear >= 2000 && queryYear <= 2100
      ? queryYear
      : baseDate.getFullYear();
    const selectedMonth = Number.isInteger(queryMonth) && queryMonth >= 1 && queryMonth <= 12
      ? queryMonth
      : (baseDate.getMonth() + 1);

    const toYmd = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const selectedMonthStart = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
    const nextMonthStart = toYmd(new Date(selectedYear, selectedMonth, 1));
    const chartStartDate = toYmd(new Date(selectedYear, selectedMonth - 6, 1));

    const [[totalShowrooms]] = sid
      ? await pool.query("SELECT COUNT(*) AS count FROM showrooms WHERE status = 'active' AND id = ?", [sid])
      : await pool.query("SELECT COUNT(*) AS count FROM showrooms WHERE status = 'active'");

    const [[totalCars]] = sid
      ? await pool.query(`
          SELECT COUNT(*) AS count FROM cars c
          LEFT JOIN showroom_inventory si ON si.car_id = c.id
          WHERE c.status = 'available' AND si.showroom_id = ?`, [sid])
      : await pool.query("SELECT COUNT(*) AS count FROM cars WHERE status = 'available'");

    const [[totalCustomers]] = sid
      ? await pool.query(`
          SELECT COUNT(DISTINCT o.customer_id) AS count FROM orders o
          WHERE o.showroom_id = ?`, [sid])
      : await pool.query('SELECT COUNT(*) AS count FROM customers');

    const [[totalEmployees]] = sid
      ? await pool.query("SELECT COUNT(*) AS count FROM employees WHERE status = 'active' AND showroom_id = ?", [sid])
      : await pool.query("SELECT COUNT(*) AS count FROM employees WHERE status = 'active'");

    const monthRevenueParams = [selectedMonthStart, nextMonthStart, ...sidParam];
    const [[monthRevenue]] = await pool.query(`
      SELECT COALESCE(SUM(final_price), 0) AS total
      FROM orders
      WHERE status != 'cancelled'
        AND order_date >= ?
        AND order_date < ?
        ${sidFilter}
    `, monthRevenueParams);

    const totalOrdersParams = [selectedMonthStart, nextMonthStart, ...sidParam];
    const [[totalOrders]] = await pool.query(`
      SELECT COUNT(*) AS count
      FROM orders
      WHERE status != 'cancelled'
        AND order_date >= ?
        AND order_date < ?
        ${sidFilter}
    `, totalOrdersParams);

    const pendingOrdersParams = [selectedMonthStart, nextMonthStart, ...sidParam];
    const [[pendingOrders]] = await pool.query(`
      SELECT COUNT(*) AS count
      FROM orders
      WHERE status IN ('pending','confirmed','processing')
        AND order_date >= ?
        AND order_date < ?
        ${sidFilter}
    `, pendingOrdersParams);

    // Revenue by showroom (admin sees all; manager sees only their own)
    const [revenueByShowroom] = await pool.query(`
      SELECT s.name AS showroom_name, COALESCE(SUM(o.final_price), 0) AS revenue, COUNT(o.id) AS orders
      FROM showrooms s
      LEFT JOIN orders o ON s.id = o.showroom_id AND o.status != 'cancelled'
      WHERE 1=1 ${sid ? ' AND s.id = ?' : ''}
      GROUP BY s.id, s.name
      ORDER BY revenue DESC
    `, sidParam);

    // Monthly revenue line chart (6 months ending at selected month)
    const monthlyRevenueParams = [chartStartDate, nextMonthStart, ...sidParam];
    const [monthlyRevenueRaw] = await pool.query(`
      SELECT
        DATE_FORMAT(order_date, '%Y-%m') AS ym,
        DATE_FORMAT(order_date, '%m/%Y') AS month,
        SUM(final_price) AS revenue,
        COUNT(*) AS orders
      FROM orders
      WHERE status != 'cancelled'
        AND order_date >= ?
        AND order_date < ?
        ${sidFilter}
      GROUP BY DATE_FORMAT(order_date, '%Y-%m'), DATE_FORMAT(order_date, '%m/%Y')
      ORDER BY ym
    `, monthlyRevenueParams);

    const byYm = new Map();
    monthlyRevenueRaw.forEach((row) => {
      byYm.set(row.ym, {
        month: row.month,
        revenue: Number(row.revenue || 0),
        orders: Number(row.orders || 0),
      });
    });

    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(selectedYear, selectedMonth - 1 - i, 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const ym = `${y}-${m}`;
      monthlyRevenue.push(
        byYm.get(ym) || {
          month: `${m}/${y}`,
          revenue: 0,
          orders: 0,
        }
      );
    }

    const nextMonthDate = new Date(selectedYear, selectedMonth, 1);
    const cacheKey = `pred_${sid || 'all'}_${selectedYear}_${selectedMonth}`;
    let predicted = predictionCache.get(cacheKey);
    if (predicted === undefined) {
      predicted = predictWithPythonSklearn(monthlyRevenue);
      predictionCache.set(cacheKey, predicted);
    }
    const predictedNextRevenue = {
      month: `${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}/${nextMonthDate.getFullYear()}`,
      revenue: predicted.revenue,
      method: predicted.method,
      slope: predicted.slope,
      intercept: predicted.intercept,
      r2: predicted.r2,
    };

    // Cars by model
    const [carsByModel] = await pool.query(`
      SELECT cm.model, COUNT(*) AS count
      FROM cars c
      JOIN car_models cm ON c.car_model_id = cm.id
      ${sid ? 'LEFT JOIN showroom_inventory si ON si.car_id = c.id WHERE si.showroom_id = ?' : 'WHERE 1=1'}
      GROUP BY cm.model
      ORDER BY count DESC
      LIMIT 10
    `, sidParam);

    res.json({
      success: true,
      data: {
        totalShowrooms: totalShowrooms.count,
        totalCars: totalCars.count,
        totalCustomers: totalCustomers.count,
        totalEmployees: totalEmployees.count,
        monthRevenue: monthRevenue.total,
        totalOrders: totalOrders.count,
        pendingOrders: pendingOrders.count,
        selectedYear,
        selectedMonth,
        revenueByShowroom,
        monthlyRevenue,
        predictedNextRevenue,
        carsByModel,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
