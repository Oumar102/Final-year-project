const express = require('express');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// ADMIN: list all technicians (for the assignment dropdown)
router.get('/technicians', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT user_id, full_name, phone FROM users WHERE role = 'technician' ORDER BY full_name"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: assign a technician to an outage
router.post('/assignments', authenticate, authorize('admin'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { outage_id, technician_id } = req.body;
    if (!outage_id || !technician_id) {
      return res.status(400).json({ error: 'outage_id and technician_id are required' });
    }

    const [outage] = await conn.query('SELECT status FROM outages WHERE outage_id = ?', [outage_id]);
    if (outage.length === 0) {
      return res.status(404).json({ error: 'Outage not found' });
    }
    if (outage[0].status === 'resolved') {
      return res.status(400).json({ error: 'This outage is already resolved' });
    }

    const [tech] = await conn.query(
      "SELECT user_id FROM users WHERE user_id = ? AND role = 'technician'",
      [technician_id]
    );
    if (tech.length === 0) {
      return res.status(400).json({ error: 'Invalid technician' });
    }

    await conn.beginTransaction();
    await conn.query(
      'INSERT INTO assignments (outage_id, technician_id, assigned_by) VALUES (?, ?, ?)',
      [outage_id, technician_id, req.user.user_id]
    );
    await conn.query(
      "UPDATE outages SET status = 'assigned' WHERE outage_id = ? AND status = 'reported'",
      [outage_id]
    );
    await conn.commit();

    res.status(201).json({ message: 'Technician assigned' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// TECHNICIAN: view outages currently assigned to me
router.get('/assignments/mine', authenticate, authorize('technician'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.outage_id, a.name AS area, a.arrondissement, o.address, o.description, o.status,
              o.reported_at, u.full_name AS reporter, u.phone AS reporter_phone,
              asg.assigned_at
       FROM assignments asg
       JOIN outages o ON asg.outage_id = o.outage_id
       JOIN areas a ON o.area_id = a.area_id
       JOIN users u ON o.reported_by = u.user_id
       WHERE asg.technician_id = ?
         AND asg.assignment_id = (
           SELECT MAX(assignment_id) FROM assignments WHERE outage_id = o.outage_id
         )
       ORDER BY asg.assigned_at DESC`,
      [req.user.user_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TECHNICIAN: update repair status and add a maintenance note
router.put('/outages/:id/status', authenticate, authorize('technician'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const outage_id = req.params.id;
    const { status, notes } = req.body;

    if (!['in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: "status must be 'in_progress' or 'resolved'" });
    }
    if (!notes) {
      return res.status(400).json({ error: 'notes are required' });
    }

    // Is this outage currently assigned to THIS technician?
    const [current] = await conn.query(
      'SELECT technician_id FROM assignments WHERE outage_id = ? ORDER BY assignment_id DESC LIMIT 1',
      [outage_id]
    );
    if (current.length === 0 || current[0].technician_id !== req.user.user_id) {
      return res.status(403).json({ error: 'This outage is not assigned to you' });
    }

    const [outage] = await conn.query('SELECT status FROM outages WHERE outage_id = ?', [outage_id]);
    if (outage[0].status === 'resolved') {
      return res.status(400).json({ error: 'This outage is already resolved' });
    }

    await conn.beginTransaction();
    await conn.query(
      'INSERT INTO maintenance_records (outage_id, technician_id, notes, status_after) VALUES (?, ?, ?, ?)',
      [outage_id, req.user.user_id, notes, status]
    );
    if (status === 'resolved') {
      await conn.query(
        "UPDATE outages SET status = 'resolved', resolved_at = NOW() WHERE outage_id = ?",
        [outage_id]
      );
    } else {
      await conn.query(
        "UPDATE outages SET status = 'in_progress' WHERE outage_id = ?",
        [outage_id]
      );
    }
    await conn.commit();

    res.json({ message: 'Status updated', status });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ADMIN: view the maintenance history of an outage
router.get('/outages/:id/history', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.record_id, u.full_name AS technician, m.notes, m.status_after, m.created_at
       FROM maintenance_records m
       JOIN users u ON m.technician_id = u.user_id
       WHERE m.outage_id = ?
       ORDER BY m.created_at`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;