const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const { userId, partnerId } = req.query;
  if (userId && partnerId) {
    const rows = db
      .prepare(
        `SELECT * FROM messages
         WHERE (fromId = ? AND toId = ?) OR (fromId = ? AND toId = ?)
         ORDER BY created_at ASC, id ASC`
      )
      .all(userId, partnerId, partnerId, userId);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM messages ORDER BY created_at ASC, id ASC').all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { fromId, toId, text, time = 'Just now' } = req.body || {};
  if (!fromId || !toId || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'fromId, toId, and non-empty text are required' });
  }

  const id = `m_${Date.now()}`;
  db.prepare(
    'INSERT INTO messages (id, fromId, toId, text, time) VALUES (?, ?, ?, ?, ?)'
  ).run(id, fromId, toId, text.trim(), time);

  const created = db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
  res.status(201).json(created);
});

module.exports = router;
