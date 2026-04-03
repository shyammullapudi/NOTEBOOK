const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database connection
const pool = new Pool({
  host: 'ep-winter-cell-anzvsdxi-pooler.c-6.us-east-1.aws.neon.tech',
  port: 5432,
  user: 'neondb_owner',
  password: 'npg_sMcPz8pJu2gw',
  database: 'neondb',
  ssl: true
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error acquiring client', err.stack);
  }
  console.log('Database connected successfully');
  release();
});

// Routes
app.get('/api/notes', async (req, res) => {
  try {
    const { search, category, pinned } = req.query;
    let query = 'SELECT * FROM notes ORDER BY pinned DESC, created_date DESC';
    const params = [];
    let paramIndex = 1;

    if (search) {
      query = query.replace('ORDER BY', `WHERE (title ILIKE $${paramIndex} OR content ILIKE $${paramIndex}) ORDER BY`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category && category !== 'all') {
      const whereClause = search ? 'AND' : 'WHERE';
      query = query.replace('ORDER BY', `${whereClause} category = $${paramIndex} ORDER BY`);
      params.push(category);
      paramIndex++;
    }

    if (pinned === 'true') {
      const whereClause = (search || category) ? 'AND' : 'WHERE';
      query = query.replace('ORDER BY', `${whereClause} pinned = true ORDER BY`);
      paramIndex++;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM notes WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/notes', async (req, res) => {
  try {
    const { title, content, category, pinned, tags, priority } = req.body;
    const result = await pool.query(
      'INSERT INTO notes (title, content, category, pinned, tags, priority) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [title, content, category || 'general', pinned || false, tags || [], priority || 'normal']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, pinned, tags, priority } = req.body;
    const result = await pool.query(
      'UPDATE notes SET title = $1, content = $2, category = $3, pinned = $4, tags = $5, priority = $6, updated_date = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
      [title, content, category, pinned, tags, priority, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM notes WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json({ message: 'Note deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT category FROM notes ORDER BY category');
    res.json(result.rows.map(row => row.category));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});