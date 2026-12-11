const express = require('express');
const { db, serializePartnership } = require('../db');

const router = express.Router();

router.get('/requests', (req, res) => {
  const rows = db.prepare('SELECT * FROM requests ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/requests', (req, res) => {
  const { fromId, toId, message = '' } = req.body || {};
  if (!fromId || !toId) {
    return res.status(400).json({ error: 'fromId and toId are required' });
  }

  const id = `r_${Date.now()}`;
  const date = new Date().toISOString().slice(0, 10);

  db.prepare(
    'INSERT INTO requests (id, fromId, toId, message, status, date) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, fromId, toId, String(message || ''), 'pending', date);

  const created = db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
  res.status(201).json(created);
});

router.post('/requests/:id/accept', (req, res) => {
  const reqRow = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!reqRow) return res.status(404).json({ error: 'Request not found' });

  const acceptTx = db.transaction(() => {
    db.prepare("UPDATE requests SET status = 'accepted' WHERE id = ?").run(req.params.id);

    let partnership = db
      .prepare(
        'SELECT * FROM partnerships WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)'
      )
      .get(reqRow.fromId, reqRow.toId, reqRow.toId, reqRow.fromId);

    if (!partnership) {
      const pId = `p_${Date.now()}`;
      db.prepare('INSERT INTO partnerships (id, user1_id, user2_id) VALUES (?, ?, ?)').run(
        pId,
        reqRow.fromId,
        reqRow.toId
      );
      partnership = db.prepare('SELECT * FROM partnerships WHERE id = ?').get(pId);
    }

    const updatedReq = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
    return {
      request: updatedReq,
      partnership: serializePartnership(partnership),
    };
  });

  res.json(acceptTx());
});

router.post('/requests/:id/reject', (req, res) => {
  const reqRow = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!reqRow) return res.status(404).json({ error: 'Request not found' });

  db.prepare("UPDATE requests SET status = 'rejected' WHERE id = ?").run(req.params.id);
  const updated = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  res.json({ request: updated });
});

router.delete('/requests/:id', (req, res) => {
  const result = db.prepare('DELETE FROM requests WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Request not found' });
  res.json({ deleted: true, id: req.params.id });
});

router.get('/partnerships', (req, res) => {
  const rows = db.prepare('SELECT * FROM partnerships').all();
  res.json(rows.map(serializePartnership));
});

module.exports = router;
