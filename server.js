require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "*"
}));
app.use(express.json());

async function testDB() {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Connected to database successfully!');
  } catch (err) {
    console.error('❌ Database connection error:', err.message);
  }
}
testDB();

app.get('/api/reports', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM reports');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

app.post('/api/reports', async (req, res) => {
  try {
    const { reporter_name, contact, incident_type, description, barangay, status } = req.body;
    const newReport = await pool.query(
      'INSERT INTO reports (reporter_name, contact, incident_type, description, barangay, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [reporter_name, contact, incident_type, description, barangay, status]
    );
    res.json(newReport.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add report' });
  }
});

app.put('/api/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await pool.query('UPDATE reports SET status = $1 WHERE id = $2 RETURNING *', [status, id]);
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

app.delete('/api/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM reports WHERE id = $1', [id]);
    res.json({ message: 'Report deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

if (process.env.VERCEL) {
  module.exports = app;
} else {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}
