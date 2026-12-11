const express = require('express');
const { db, serializeUser } = require('../db');

const router = express.Router();

const DEFAULT_COURSES_BY_DEPT = {
  'Computer Science': [
    'CS 201 - Data Structures & Algorithms',
    'CS 310 - Operating Systems',
  ],
  Mathematics: ['MATH 151 - Calculus II', 'MATH 240 - Linear Algebra'],
  Biology: ['BIO 115 - Cell Biology', 'BIO 220 - Genetics'],
  Economics: ['ECON 102 - Macroeconomics', 'ECON 240 - Econometrics'],
  Psychology: ['PSYC 101 - General Psychology', 'PSYC 230 - Cognitive Neuroscience'],
  'Mechanical Engineering': ['ME 250 - Thermodynamics', 'ME 310 - Fluid Dynamics'],
};

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const normalized = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT * FROM users WHERE LOWER(email) = ? AND password = ?')
    .get(normalized, password);

  if (!row) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  res.json({ user: serializeUser(row) });
});

router.post('/register', (req, res) => {
  const { name, year = 'Freshman', email, department = 'Computer Science', password } = req.body || {};
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res.status(400).json({ error: 'name, email, and password are required' });
  }

  const normalized = email.trim().toLowerCase();
  const existing = db
    .prepare('SELECT id FROM users WHERE LOWER(email) = ?')
    .get(normalized);
  if (existing) {
    return res.status(409).json({ error: 'Email already registered.' });
  }

  const id = `u_${Date.now()}`;
  const defaultCourses = DEFAULT_COURSES_BY_DEPT[department] || [];
  const bio = `Studying ${department}. Excited to find study partners!`;
  const availability = ['Mon-Evening', 'Wed-Evening', 'Sat-Morning'];

  db.prepare(`
    INSERT INTO users (
      id, name, email, password, year, department, color, bio,
      courses, subjects, interests, studyStyle, location, goalHours,
      availability, visible, notifs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    name.trim(),
    normalized,
    password,
    year,
    department,
    '#6366f1',
    bio,
    JSON.stringify(defaultCourses),
    '[]',
    '[]',
    'Pomodoro (25/5)',
    'Main Library',
    15,
    JSON.stringify(availability),
    1,
    1
  );

  const created = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.status(201).json({ user: serializeUser(created) });
});

module.exports = router;
