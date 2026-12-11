const express = require('express');
const { db, serializeGroup } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM groups ORDER BY created_at DESC').all();
  res.json(rows.map(serializeGroup));
});

router.post('/', (req, res) => {
  const { name, course = '', desc = '', cadence = '', max = 8, creatorId } = req.body || {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }

  const id = `g_${Date.now()}`;
  const members = creatorId ? [creatorId] : [];

  db.prepare(
    'INSERT INTO groups (id, name, course, desc, max, members, cadence) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name.trim(), course, desc, Number(max) || 8, JSON.stringify(members), cadence);

  const created = db.prepare('SELECT * FROM groups WHERE id = ?').get(id);
  res.status(201).json(serializeGroup(created));
});

router.post('/:id/toggle-membership', (req, res) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const row = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Group not found' });

  const group = serializeGroup(row);
  const isMember = group.members.includes(userId);
  if (!isMember && group.members.length >= group.max) {
    return res.status(400).json({ error: 'Group is full' });
  }

  const nextMembers = isMember
    ? group.members.filter((m) => m !== userId)
    : [...group.members, userId];

  db.prepare('UPDATE groups SET members = ? WHERE id = ?').run(
    JSON.stringify(nextMembers),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  res.json(serializeGroup(updated));
});

router.get('/:id/messages', (req, res) => {
  const rows = db
    .prepare('SELECT id, groupId, senderId, text, time FROM group_messages WHERE groupId = ? ORDER BY id ASC')
    .all(req.params.id);
  res.json(rows);
});

router.post('/:id/messages', (req, res) => {
  const { senderId, text, time = 'Just now' } = req.body || {};
  if (!senderId || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'senderId and non-empty text are required' });
  }

  const groupExists = db.prepare('SELECT id FROM groups WHERE id = ?').get(req.params.id);
  if (!groupExists) return res.status(404).json({ error: 'Group not found' });

  const result = db
    .prepare('INSERT INTO group_messages (groupId, senderId, text, time) VALUES (?, ?, ?, ?)')
    .run(req.params.id, senderId, text.trim(), time);

  const created = db
    .prepare('SELECT id, groupId, senderId, text, time FROM group_messages WHERE id = ?')
    .get(result.lastInsertRowid);
  res.status(201).json(created);
});

module.exports = router;
