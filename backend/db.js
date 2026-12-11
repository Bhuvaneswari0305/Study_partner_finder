const path = require('path');
const Database = require('better-sqlite3');
const SEED = require('./seed');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subject TEXT DEFAULT '',
    type TEXT DEFAULT 'session',
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    year TEXT DEFAULT 'Freshman',
    department TEXT DEFAULT '',
    color TEXT DEFAULT '#6366f1',
    bio TEXT DEFAULT '',
    courses TEXT DEFAULT '[]',
    subjects TEXT DEFAULT '[]',
    interests TEXT DEFAULT '[]',
    studyStyle TEXT DEFAULT 'Pomodoro (25/5)',
    location TEXT DEFAULT 'Main Library',
    goalHours INTEGER DEFAULT 15,
    availability TEXT DEFAULT '[]',
    visible INTEGER DEFAULT 1,
    notifs INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS partnerships (
    id TEXT PRIMARY KEY,
    user1_id TEXT NOT NULL,
    user2_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    fromId TEXT NOT NULL,
    toId TEXT NOT NULL,
    message TEXT DEFAULT '',
    status TEXT DEFAULT 'pending',
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    fromId TEXT NOT NULL,
    toId TEXT NOT NULL,
    text TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    course TEXT DEFAULT '',
    desc TEXT DEFAULT '',
    max INTEGER DEFAULT 8,
    members TEXT DEFAULT '[]',
    cadence TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS group_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    groupId TEXT NOT NULL,
    senderId TEXT NOT NULL,
    text TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    withLabel TEXT DEFAULT '',
    course TEXT DEFAULT '',
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    hours REAL NOT NULL,
    location TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS logs (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    course TEXT DEFAULT '',
    hours REAL NOT NULL,
    note TEXT DEFAULT '',
    date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

function parseJsonArray(val) {
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function serializeUser(row, { includePassword = false } = {}) {
  if (!row) return null;
  const user = {
    id: row.id,
    name: row.name,
    email: row.email,
    year: row.year,
    department: row.department,
    color: row.color,
    bio: row.bio,
    courses: parseJsonArray(row.courses),
    subjects: parseJsonArray(row.subjects),
    interests: parseJsonArray(row.interests),
    studyStyle: row.studyStyle,
    location: row.location,
    goalHours: row.goalHours,
    availability: parseJsonArray(row.availability),
    visible: Boolean(row.visible),
    notifs: Boolean(row.notifs),
  };
  if (includePassword) {
    user.password = row.password;
  }
  return user;
}

function serializePartnership(row) {
  return {
    id: row.id,
    users: [row.user1_id, row.user2_id],
  };
}

function serializeGroup(row) {
  return {
    id: row.id,
    name: row.name,
    course: row.course,
    desc: row.desc,
    max: row.max,
    members: parseJsonArray(row.members),
    cadence: row.cadence,
  };
}

function serializeSession(row) {
  return {
    id: row.id,
    title: row.title,
    withLabel: row.withLabel,
    course: row.course,
    date: row.date,
    time: row.time,
    hours: row.hours,
    location: row.location,
    notes: row.notes,
    completed: Boolean(row.completed),
  };
}

const seedAll = db.transaction(() => {
  const insertUser = db.prepare(`
    INSERT INTO users (
      id, name, email, password, year, department, color, bio,
      courses, subjects, interests, studyStyle, location, goalHours,
      availability, visible, notifs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const u of SEED.users) {
    insertUser.run(
      u.id,
      u.name,
      u.email,
      u.password,
      u.year,
      u.department,
      u.color,
      u.bio,
      JSON.stringify(u.courses || []),
      JSON.stringify(u.subjects || []),
      JSON.stringify(u.interests || []),
      u.studyStyle,
      u.location,
      u.goalHours,
      JSON.stringify(u.availability || []),
      u.visible ? 1 : 0,
      u.notifs ? 1 : 0
    );
  }

  const insertPartnership = db.prepare(
    'INSERT INTO partnerships (id, user1_id, user2_id) VALUES (?, ?, ?)'
  );
  for (const p of SEED.partnerships) {
    insertPartnership.run(p.id, p.users[0], p.users[1]);
  }

  const insertRequest = db.prepare(
    'INSERT INTO requests (id, fromId, toId, message, status, date) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const r of SEED.requests) {
    insertRequest.run(r.id, r.fromId, r.toId, r.message, r.status, r.date);
  }

  const insertMessage = db.prepare(
    'INSERT INTO messages (id, fromId, toId, text, time) VALUES (?, ?, ?, ?, ?)'
  );
  for (const m of SEED.messages) {
    insertMessage.run(m.id, m.fromId, m.toId, m.text, m.time);
  }

  const insertGroup = db.prepare(
    'INSERT INTO groups (id, name, course, desc, max, members, cadence) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (const g of SEED.groups) {
    insertGroup.run(
      g.id,
      g.name,
      g.course,
      g.desc,
      g.max,
      JSON.stringify(g.members || []),
      g.cadence
    );
  }

  const insertGroupMsg = db.prepare(
    'INSERT INTO group_messages (groupId, senderId, text, time) VALUES (?, ?, ?, ?)'
  );
  for (const [groupId, msgs] of Object.entries(SEED.groupMessages || {})) {
    for (const gm of msgs) {
      insertGroupMsg.run(groupId, gm.senderId, gm.text, gm.time);
    }
  }

  const insertSession = db.prepare(`
    INSERT INTO sessions (id, title, withLabel, course, date, time, hours, location, notes, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of SEED.sessions) {
    insertSession.run(
      s.id,
      s.title,
      s.withLabel,
      s.course,
      s.date,
      s.time,
      s.hours,
      s.location,
      s.notes || '',
      s.completed ? 1 : 0
    );
  }

  const insertLog = db.prepare(
    'INSERT INTO logs (id, userId, course, hours, note, date) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const l of SEED.logs) {
    insertLog.run(l.id, l.userId, l.course, l.hours, l.note, l.date);
  }
});

const resetDatabase = db.transaction(() => {
  db.exec(`
    DELETE FROM users;
    DELETE FROM partnerships;
    DELETE FROM requests;
    DELETE FROM messages;
    DELETE FROM groups;
    DELETE FROM group_messages;
    DELETE FROM sessions;
    DELETE FROM logs;
  `);
  seedAll();
});

// Seed initial StudySync data if users table is empty
const { count: userCount } = db.prepare('SELECT COUNT(*) AS count FROM users').get();
if (userCount === 0) {
  seedAll();
}

// Seed sample items if items table is empty
const { count: itemCount } = db.prepare('SELECT COUNT(*) AS count FROM items').get();
if (itemCount === 0) {
  const insertItem = db.prepare(
    'INSERT INTO items (title, subject, type, status) VALUES (?, ?, ?, ?)'
  );
  insertItem.run('Algorithms & Data Structures Prep', 'CS301', 'group', 'active');
  insertItem.run('Linear Algebra Problem Set Review', 'MATH204', 'session', 'active');
}

function getFullState() {
  const users = db.prepare('SELECT * FROM users').all().map((u) => serializeUser(u));
  const partnerships = db
    .prepare('SELECT * FROM partnerships')
    .all()
    .map(serializePartnership);
  const requests = db.prepare('SELECT * FROM requests').all();
  const messages = db.prepare('SELECT * FROM messages').all();
  const groups = db.prepare('SELECT * FROM groups').all().map(serializeGroup);

  const groupMessages = {};
  for (const g of groups) {
    groupMessages[g.id] = [];
  }
  const gmRows = db.prepare('SELECT * FROM group_messages ORDER BY id ASC').all();
  for (const row of gmRows) {
    if (!groupMessages[row.groupId]) groupMessages[row.groupId] = [];
    groupMessages[row.groupId].push({
      id: row.id,
      senderId: row.senderId,
      text: row.text,
      time: row.time,
    });
  }

  const sessions = db
    .prepare('SELECT * FROM sessions ORDER BY created_at DESC, id DESC')
    .all()
    .map(serializeSession);
  const logs = db
    .prepare('SELECT * FROM logs ORDER BY created_at DESC, id DESC')
    .all();

  return {
    demoId: SEED.demoId,
    users,
    partnerships,
    requests,
    messages,
    groups,
    groupMessages,
    sessions,
    logs,
  };
}

module.exports = {
  db,
  resetDatabase,
  getFullState,
  serializeUser,
  serializePartnership,
  serializeGroup,
  serializeSession,
};
