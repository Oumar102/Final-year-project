const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// CITIZEN: submit an outage report
router.post('/', authenticate, authorize('citizen'), async (req, res) => {
  try {
    const { area_id, address, description } = req.body;

    if (!area_id || !description) {
      return res.status(400).json({ error: 'area_id and description are required' });
    }

    const [area] = await pool.query('SELECT area_id FROM areas WHERE area_id = ?', [area_id]);
    if (area.length === 0) {
      return res.status(400).json({ error: 'Invalid area' });
    }

    const [result] = await pool.query(
      'INSERT INTO outages (reported_by, area_id, address, description) VALUES (?, ?, ?, ?)',
      [req.user.user_id, area_id, address || null, description]
    );

    res.status(201).json({ message: 'Outage reported', outage_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CITIZEN: view only my own reports
router.get('/mine', authenticate, authorize('citizen'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.outage_id, a.name AS area, a.arrondissement,o.address, o.description,
              o.status, o.reported_at, o.resolved_at
       FROM outages o
       JOIN areas a ON o.area_id = a.area_id
       WHERE o.reported_by = ?
       ORDER BY o.reported_at DESC`,
      [req.user.user_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: view all reports (with the currently assigned technician)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.outage_id, a.name AS area, a.arrondissement, a.arrondissement, o.address, o.description,
              o.status, o.reported_at, o.resolved_at,
              u.full_name AS reporter, u.phone AS reporter_phone,
              t.full_name AS technician
       FROM outages o
       JOIN areas a ON o.area_id = a.area_id
       JOIN users u ON o.reported_by = u.user_id
       LEFT JOIN assignments asg ON asg.assignment_id = (
         SELECT MAX(assignment_id) FROM assignments WHERE outage_id = o.outage_id
       )
       LEFT JOIN users t ON asg.technician_id = t.user_id
       ORDER BY o.reported_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;