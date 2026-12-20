import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Cada migração roda uma vez só, na ordem. Para mudar o banco, adicione uma nova no fim.
const MIGRATIONS = [
  `CREATE TABLE users (
     id          TEXT PRIMARY KEY,           -- id do Discord
     name        TEXT NOT NULL,
     avatar_url  TEXT,
     created_at  INTEGER NOT NULL,
     last_seen   INTEGER NOT NULL
   );
   CREATE TABLE avatars (
     user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
     look        TEXT NOT NULL DEFAULT '{}'  -- aparência em JSON
   );
   CREATE TABLE rooms (
     id          INTEGER PRIMARY KEY AUTOINCREMENT,
     owner_id    TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
     name        TEXT NOT NULL,
     wall_color  TEXT NOT NULL DEFAULT '#d9d4cc',
     floor_color TEXT NOT NULL DEFAULT '#8b6b4a',
     is_private  INTEGER NOT NULL DEFAULT 1,
     updated_at  INTEGER NOT NULL
   );
   CREATE TABLE room_items (
     id          INTEGER PRIMARY KEY AUTOINCREMENT,
     room_id     INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
     kind        TEXT NOT NULL,
     x REAL NOT NULL, y REAL NOT NULL, z REAL NOT NULL,
     ry REAL NOT NULL DEFAULT 0,
     color       TEXT
   );
   CREATE TABLE room_guests (
     room_id     INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
     user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     PRIMARY KEY (room_id, user_id)
   );
   CREATE TABLE sessions (
     token_hash  TEXT PRIMARY KEY,
     user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires_at  INTEGER NOT NULL
   );`,
];

export function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

function migrate(db) {
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (n INTEGER PRIMARY KEY)');
  const done = new Set(db.prepare('SELECT n FROM _migrations').all().map((r) => r.n));
  MIGRATIONS.forEach((sql, n) => {
    if (done.has(n)) return;
    db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO _migrations (n) VALUES (?)').run(n);
    })();
  });
}

const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Cria ou atualiza o usuário e garante que ele tenha avatar e quarto.
export function upsertUser(db, { id, name, avatarUrl }) {
  const now = Date.now();
  db.transaction(() => {
    db.prepare(
      `INSERT INTO users (id, name, avatar_url, created_at, last_seen) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar_url = excluded.avatar_url, last_seen = excluded.last_seen`
    ).run(id, name, avatarUrl ?? null, now, now);
    db.prepare('INSERT OR IGNORE INTO avatars (user_id) VALUES (?)').run(id);
    db.prepare('INSERT OR IGNORE INTO rooms (owner_id, name, updated_at) VALUES (?, ?, ?)').run(
      id,
      `Quarto de ${name}`,
      now
    );
  })();
  return getUser(db, id);
}

export function getUser(db, id) {
  return db.prepare('SELECT id, name, avatar_url AS avatarUrl FROM users WHERE id = ?').get(id) ?? null;
}

export function createSession(db, userId, days = 30) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    hash(token),
    userId,
    Date.now() + days * 864e5
  );
  return token;
}

export function userFromSession(db, token) {
  if (!token || typeof token !== 'string') return null;
  const row = db
    .prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
    .get(hash(token), Date.now());
  return row ? getUser(db, row.user_id) : null;
}

export function deleteSession(db, token) {
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token));
}

export function getRoomOf(db, userId) {
  return db.prepare('SELECT * FROM rooms WHERE owner_id = ?').get(userId) ?? null;
}

export function getLook(db, userId) {
  const row = db.prepare('SELECT look FROM avatars WHERE user_id = ?').get(userId);
  try { return row ? JSON.parse(row.look) : {}; } catch { return {}; }
}

export function setLook(db, userId, look) {
  db.prepare('UPDATE avatars SET look = ? WHERE user_id = ?').run(JSON.stringify(look), userId);
}
