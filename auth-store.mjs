import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const kdfOptions = { N: 2 ** 17, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };
const fakeSalt = randomBytes(16);
const fakeHash = randomBytes(32);
export const sessionLifetimeSeconds = 24 * 60 * 60;

export function normalizeUsername(value) {
  if (typeof value !== 'string') return null;
  const username = value.trim().toLowerCase();
  return /^[a-z0-9_.-]{3,40}$/.test(username) ? username : null;
}

export function validPassword(value) {
  return typeof value === 'string' && value.length >= 12 && value.length <= 128;
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function openAuthStore(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      salt BLOB NOT NULL,
      password_hash BLOB NOT NULL,
      role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  `);

  const findUser = db.prepare('SELECT id, salt, password_hash FROM users WHERE username = ?');
  const addUser = db.prepare('INSERT INTO users (username, salt, password_hash) VALUES (?, ?, ?) ON CONFLICT(username) DO NOTHING');
  const findSession = db.prepare(`
    SELECT users.username, users.role FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `);
  const saveSession = db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)');
  const deleteSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const expireSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');
  const promote = db.prepare("UPDATE users SET role = 'admin' WHERE username = ? AND role <> 'admin' RETURNING id");
  const revoke = db.prepare('DELETE FROM sessions WHERE user_id = ?');

  function sessionUser(token) {
    return token ? findSession.get(tokenHash(token), Date.now()) ?? null : null;
  }

  function logout(token) {
    if (token) deleteSession.run(tokenHash(token));
  }

  return {
    async register(username, password) {
      const salt = randomBytes(16);
      const hash = await deriveKey(password, salt, 32, kdfOptions);
      return addUser.run(username, salt, hash).changes === 1;
    },
    async login(username, password, previousToken) {
      const user = findUser.get(username);
      const hash = await deriveKey(password, user?.salt ?? fakeSalt, 32, kdfOptions);
      if (!timingSafeEqual(hash, user?.password_hash ?? fakeHash) || !user) return null;

      const token = randomBytes(32).toString('hex');
      const now = Date.now();
      db.exec('BEGIN IMMEDIATE');
      try {
        expireSessions.run(now);
        logout(previousToken);
        saveSession.run(tokenHash(token), user.id, now + sessionLifetimeSeconds * 1000);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return token;
    },
    sessionUser,
    logout,
    grantAdmin(username) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const updated = promote.get(username);
        if (updated) revoke.run(updated.id);
        const exists = Boolean(updated ?? findUser.get(username));
        db.exec('COMMIT');
        return exists;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => db.close(),
  };
}
