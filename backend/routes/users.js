const express = require('express');
const { db, serializeUser } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM users').all();
  res.json(rows.map((r) => serializeUser(r)));
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json(serializeUser(row));
});

router.patch('/:id/onboarding', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'User not found' });

  const { courses, studyStyle, location, interests } = req.body || {};
  db.prepare(`
    UPDATE users
    SET courses = ?, studyStyle = ?, location = ?, interests = ?
    WHERE id = ?
  `).run(
    JSON.stringify(Array.isArray(courses) ? courses : JSON.parse(existing.courses)),
    typeof studyStyle === 'string' && studyStyle.trim() ? studyStyle.trim() : existing.studyStyle,
    typeof location === 'string' && location.trim() ? location.trim() : existing.location,
    JSON.stringify(Array.isArray(interests) ? interests : JSON.parse(existing.interests)),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({ user: serializeUser(updated) });
});

router.patch('/:id/profile', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'User not found' });

  const { name, department, bio, courses, availability } = req.body || {};
  db.prepare(`
    UPDATE users
    SET name = ?, department = ?, bio = ?, courses = ?, availability = ?
    WHERE id = ?
  `).run(
    typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    typeof department === 'string' && department.trim() ? department.trim() : existing.department,
    typeof bio === 'string' ? bio : existing.bio,
    JSON.stringify(Array.isArray(courses) ? courses : JSON.parse(existing.courses)),
    JSON.stringify(Array.isArray(availability) ? availability : JSON.parse(existing.availability)),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({ user: serializeUser(updated) });
});

router.patch('/:id/settings', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'User not found' });

  const { email, notifs, visible } = req.body || {};
  const nextEmail =
    typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : existing.email;

  if (nextEmail !== existing.email.toLowerCase()) {
    const conflict = db
      .prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?')
      .get(nextEmail, req.params.id);
    if (conflict) {
      return res.status(409).json({ error: 'Email already in use' });
    }
  }

  db.prepare('UPDATE users SET email = ?, notifs = ?, visible = ? WHERE id = ?').run(
    nextEmail,
    typeof notifs === 'boolean' ? (notifs ? 1 : 0) : existing.notifs,
    typeof visible === 'boolean' ? (visible ? 1 : 0) : existing.visible,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json({ user: serializeUser(updated) });
});

module.exports = router;
