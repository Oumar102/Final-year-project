const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// ADMIN: numbers used by the dashboard charts
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [byStatus] = await pool.query(
      'SELECT status, COUNT(*) AS total FROM outages GROUP BY status'
    );

    const [byArea] = await pool.query(
      `SELECT a.name AS area, a.arrondissement, COUNT(*) AS total
       FROM outages o
       JOIN areas a ON o.area_id = a.area_id
       GROUP BY a.area_id, a.name
       ORDER BY total DESC`
    );

    const [byMonth] = await pool.query(
      `SELECT DATE_FORMAT(reported_at, '%Y-%m') AS month, COUNT(*) AS total
       FROM outages
       WHERE reported_at >= DATE_SUB(DATE_FORMAT(NOW(), '%Y-%m-01'), INTERVAL 5 MONTH)
       GROUP BY month
       ORDER BY month`
    );

    res.json({ byStatus, byArea, byMonth });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;