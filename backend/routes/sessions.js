const express = require('express');
const { db, serializeSession } = require('../db');

const router = express.Router();

router.get('/sessions', (req, res) => {
  const rows = db.prepare('SELECT * FROM sessions ORDER BY created_at DESC, id DESC').all();
  res.json(rows.map(serializeSession));
});

router.post('/sessions', (req, res) => {
  const {
    title,
    withLabel = '',
    course = '',
    date = new Date().toISOString().slice(0, 10),
    time = '18:00',
    hours = 1,
    location = '',
    notes = '',
  } = req.body || {};

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }

  const id = `s_${Date.now()}`;
  db.prepare(`
    INSERT INTO sessions (id, title, withLabel, course, date, time, hours, location, notes, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `).run(id, title.trim(), withLabel, course, date, time, Number(hours) || 1, location, notes);

  const created = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  res.status(201).json(serializeSession(created));
});

router.post('/sessions/:id/complete', (req, res) => {
  const { userId = 'u_alex' } = req.body || {};
  const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Session not found' });

  const completeTx = db.transaction(() => {
    db.prepare('UPDATE sessions SET completed = 1 WHERE id = ?').run(req.params.id);

    const logId = `l_${Date.now()}`;
    db.prepare(
      'INSERT INTO logs (id, userId, course, hours, note, date) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(logId, userId, row.course, row.hours, row.title, row.date);

    const updatedSession = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
    const createdLog = db.prepare('SELECT * FROM logs WHERE id = ?').get(logId);

    return {
      session: serializeSession(updatedSession),
      log: createdLog,
    };
  });

  res.json(completeTx());
});

router.delete('/sessions/:id', (req, res) => {
  const result = db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Session not found' });
  res.json({ deleted: true, id: req.params.id });
});

router.get('/logs', (req, res) => {
  const { userId } = req.query;
  const rows = userId
    ? db.prepare('SELECT * FROM logs WHERE userId = ? ORDER BY created_at DESC, id DESC').all(userId)
    : db.prepare('SELECT * FROM logs ORDER BY created_at DESC, id DESC').all();
  res.json(rows);
});

router.post('/logs', (req, res) => {
  const {
    userId,
    course = '',
    hours,
    note = '',
    date = new Date().toISOString().slice(0, 10),
  } = req.body || {};

  if (!userId || typeof Number(hours) !== 'number' || Number(hours) <= 0 || Number.isNaN(Number(hours))) {
    return res.status(400).json({ error: 'userId and positive hours are required' });
  }

  const id = `l_${Date.now()}`;
  db.prepare(
    'INSERT INTO logs (id, userId, course, hours, note, date) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, userId, course, Number(hours), note, date);

  const created = db.prepare('SELECT * FROM logs WHERE id = ?').get(id);
  res.status(201).json(created);
});

module.exports = router;
