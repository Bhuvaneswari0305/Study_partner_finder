const express = require('express');
const cors = require('cors');
const { db, getFullState, resetDatabase } = require('./db');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const requestRoutes = require('./routes/requests');
const messageRoutes = require('./routes/messages');
const groupRoutes = require('./routes/groups');
const sessionRoutes = require('./routes/sessions');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health & full-state bootstrap
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/state', (req, res) => {
  try {
    res.json(getFullState());
  } catch (err) {
    res.status(500).json({ error: 'Failed to load application state' });
  }
});

app.post('/api/reset', (req, res) => {
  try {
    resetDatabase();
    res.json(getFullState());
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset database' });
  }
});

// StudySync domain routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api', requestRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api', sessionRoutes);

// Generic items routes
app.get('/api/items', (req, res) => {
  try {
    const items = db
      .prepare('SELECT * FROM items ORDER BY created_at DESC, id DESC')
      .all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

app.post('/api/items', (req, res) => {
  const { title, subject = '', type = 'session', status = 'active' } = req.body || {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  try {
    const result = db
      .prepare('INSERT INTO items (title, subject, type, status) VALUES (?, ?, ?, ?)')
      .run(
        title.trim(),
        typeof subject === 'string' ? subject.trim() : '',
        typeof type === 'string' && type.trim() ? type.trim() : 'session',
        typeof status === 'string' && status.trim() ? status.trim() : 'active'
      );

    const created = db
      .prepare('SELECT * FROM items WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create item' });
  }
});

app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  try {
    const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete item' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
