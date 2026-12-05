import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { openAuthStore } from './auth-store.mjs';
import { createTaiLieuHay } from './server.mjs';

test('registration, persistent sessions, admin authorization and revocation', async (context) => {
  const dir = await mkdtemp(join(tmpdir(), 'tailieuhay-auth-'));
  const database = join(dir, 'test.sqlite');
  const socketPath = process.platform === 'win32' ? `\\\\.\\pipe\\tailieuhay-auth-${process.pid}` : join(dir, 'server.sock');
  const origin = 'https://tailieuhay.test';
  let server;

  async function start() {
    server = createTaiLieuHay({ database, publicOrigin: origin });
    server.listen(socketPath);
    await once(server, 'listening');
  }

  async function stop() {
    if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }

  context.after(async () => {
    await stop();
    await rm(dir, { recursive: true, force: true });
  });

  function send(path, method, headers, body) {
    return new Promise((resolve, reject) => {
      const call = request({ socketPath, path, method, agent: false, headers: { Host: new URL(origin).host, ...headers } }, (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('error', reject);
        response.on('end', () => resolve({
          status: response.statusCode,
          headers: new Headers(response.headers),
          json: () => JSON.parse(Buffer.concat(chunks).toString('utf8')),
        }));
      });
      call.on('error', (error) => reject(new Error(`${method} ${path}: ${error.message}`, { cause: error })));
      call.end(body);
    });
  }

  function get(path, cookie) {
    return send(path, 'GET', cookie ? { Cookie: cookie } : {});
  }

  function post(action, data, cookie, source = origin) {
    const headers = { 'Content-Type': 'application/json', Origin: source };
    if (cookie) headers.Cookie = cookie;
    return send(`/api/auth/${action}`, 'POST', headers, JSON.stringify(data));
  }

  function sessionCookie(response) {
    const value = response.headers.get('set-cookie');
    assert.match(value, /^__Host-tlh_session=[a-f0-9]{64}; Path=\/; HttpOnly; SameSite=Strict; Max-Age=86400; Secure$/);
    return value.split(';')[0];
  }

  await start();
  const credentials = { username: ' Learner_01 ', password: 'example passphrase 12' };
  const valid = { ...credentials, confirmation: credentials.password, role: 'admin' };

  assert.deepEqual(await (await get('/api/auth/session')).json(), { user: null });
  const anonymous = await get('/admin.html');
  assert.equal(anonymous.status, 303);
  assert.equal(anonymous.headers.get('location'), '/login.html?next=%2Fadmin.html');
  assert.equal((await get('/admin.js')).status, 401);
  assert.equal((await get('/.data/auth.sqlite')).status, 404);
  assert.equal((await post('register', { ...valid, confirmation: 'different' })).status, 400);
  assert.equal((await post('register', valid, undefined, 'https://other.example')).status, 403);
  assert.equal((await post('register', valid)).status, 201);
  assert.equal((await post('register', { ...valid, username: 'learner_01' })).status, 409);
  assert.equal((await post('login', { ...credentials, password: 'incorrect password' })).status, 401);
  let login = await post('login', credentials);
  assert.equal(login.status, 200);
  let cookie = sessionCookie(login);
  assert.deepEqual(await login.json(), { user: { username: 'learner_01', role: 'member' } });
  assert.equal((await get('/admin.html', cookie)).status, 403);
  assert.equal((await get('/admin.js', cookie)).status, 403);

  const db = new DatabaseSync(database);
  try {
    const storedUser = db.prepare('SELECT password_hash, salt FROM users').get();
    assert.equal(storedUser.password_hash.length, 32);
    assert.notEqual(Buffer.from(storedUser.password_hash).toString(), credentials.password);
    assert.equal(storedUser.salt.length, 16);
    assert.notEqual(db.prepare('SELECT token_hash FROM sessions').get().token_hash, cookie.split('=')[1]);
  } finally { db.close(); }

  await stop();
  await start();
  assert.equal((await (await get('/api/auth/session', cookie)).json()).user.username, 'learner_01');

  const store = openAuthStore(database);
  try { assert.equal(store.grantAdmin('learner_01'), true); }
  finally { store.close(); }
  assert.deepEqual(await (await get('/api/auth/session', cookie)).json(), { user: null });
  login = await post('login', credentials);
  cookie = sessionCookie(login);
  assert.equal((await login.json()).user.role, 'admin');
  assert.equal((await get('/admin.html', cookie)).status, 200);
  assert.equal((await get('/admin.js', cookie)).status, 200);
  assert.equal((await post('logout', {}, cookie, 'https://other.example')).status, 403);

  login = await post('login', credentials, cookie);
  const replacement = sessionCookie(login);
  assert.notEqual(replacement, cookie);
  assert.deepEqual(await (await get('/api/auth/session', cookie)).json(), { user: null });
  const logout = await post('logout', {}, replacement);
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
  assert.deepEqual(await (await get('/api/auth/session', replacement)).json(), { user: null });
});
