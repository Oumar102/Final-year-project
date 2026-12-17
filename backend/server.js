require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const { authenticate } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/outages', require('./routes/outages'));
app.use('/api', require('./routes/assignments'));
app.use('/api/users', require('./routes/users'));
app.use('/api/stats', require('./routes/stats'));

// List of areas (the outage form needs it for a dropdown)
app.get('/api/areas', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.area_id, a.name, a.arrondissement, r.zone
       FROM areas a
       LEFT JOIN arrondissements r ON a.arrondissement = r.arrondissement_id
       ORDER BY a.arrondissement, a.name`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/test', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS users FROM users');
    res.json({ message: 'Backend and database connected', users: rows[0].users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log('Server running on port ' + process.env.PORT);
});