import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeUsername, openAuthStore, sessionLifetimeSeconds, validPassword } from './auth-store.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const defaultDatabase = join(root, '.data', 'auth.sqlite');
const publicFiles = new Set([
  'index.html', 'courses.html', 'lesson.html', 'login.html', 'register.html', 'app.js', 'catalog.js', 'styles.css',
  'assets/audio.jpg', 'assets/auth.jpg', 'assets/ets.jpg', 'assets/grammar.jpg', 'assets/listening.jpg',
  'assets/logo.png', 'assets/reading.jpg', 'assets/study.jpg',
]);
const adminFiles = new Set(['admin.html', 'admin.js']);
const contentTypes = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg', png: 'image/png',
};

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readJson(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, 'Dữ liệu phải dùng định dạng JSON.');
  }
  const limit = 4096;
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > limit) throw new RequestError(413, 'Dữ liệu gửi lên quá dài.');
    chunks.push(chunk);
  }

  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RequestError(400, 'Dữ liệu gửi lên không hợp lệ.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new RequestError(400, 'Dữ liệu gửi lên không hợp lệ.');
  return data;
}

function throttleCredentials() {
  const windows = new Map();
  const interval = 10 * 60 * 1000;
  let lastCleanup = 0;

  return (action, address) => {
    const now = Date.now();
    if (now - lastCleanup >= interval) {
      for (const [key, window] of windows) if (window.until <= now) windows.delete(key);
      lastCleanup = now;
    }
    const key = `${action}:${address}`;
    let window = windows.get(key);
    if (!window || window.until <= now) {
      if (windows.size >= 4096 && !windows.has(key)) return interval / 1000;
      window = { count: 0, until: now + interval };
      windows.set(key, window);
    }
    window.count += 1;
    const maximum = action === 'login' ? 20 : 12;
    return window.count > maximum ? Math.ceil((window.until - now) / 1000) : 0;
  };
}

export function createTaiLieuHay({ database = defaultDatabase, publicOrigin } = {}) {
  const origin = publicOrigin ? new URL(publicOrigin) : null;
  if (origin && (origin.protocol !== 'https:' || origin.origin !== publicOrigin)) {
    throw new Error('TAI_LIEU_HAY_ORIGIN phải là URL gốc HTTPS, không kèm đường dẫn hoặc dấu / ở cuối.');
  }

  const store = openAuthStore(database);
  const sessionName = origin ? '__Host-tlh_session' : 'tlh_session';
  const throttle = throttleCredentials();
  let activeHashes = 0;

  function readToken(request) {
    const value = request.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${sessionName}=`))?.slice(sessionName.length + 1);
    return /^[a-f0-9]{64}$/.test(value ?? '') ? value : null;
  }

  function setSession(response, token) {
    response.setHeader('Set-Cookie', `${sessionName}=${token ?? ''}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token ? sessionLifetimeSeconds : 0}${origin ? '; Secure' : ''}`);
  }

  function json(response, status, body) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
  }

  async function authRoute(request, response, pathname, expectedOrigin) {
    const action = pathname.slice('/api/auth/'.length);
    if (!['session', 'register', 'login', 'logout'].includes(action)) return json(response, 404, { message: 'Không tìm thấy đường dẫn.' });
    const allowedMethod = action === 'session' ? 'GET' : 'POST';
    if (request.method !== allowedMethod) {
      response.setHeader('Allow', allowedMethod);
      return json(response, 405, { message: 'Phương thức không được hỗ trợ.' });
    }

    const token = readToken(request);
    if (action === 'session') return json(response, 200, { user: store.sessionUser(token) });
    if (request.headers.origin !== expectedOrigin) throw new RequestError(403, 'Yêu cầu phải được gửi từ trang TaiLieuHay.');
    if (action === 'logout') {
      store.logout(token);
      setSession(response, null);
      return json(response, 200, { user: null });
    }

    const { username: suppliedName, password, confirmation } = await readJson(request);
    const username = normalizeUsername(suppliedName);
    if (action === 'register') {
      if (!username) throw new RequestError(400, 'Tên đăng nhập cần từ 3 đến 40 ký tự và chỉ dùng chữ không dấu, số, dấu chấm, gạch nối hoặc gạch dưới.');
      if (!validPassword(password)) throw new RequestError(400, 'Mật khẩu cần từ 12 đến 128 ký tự.');
      if (password !== confirmation) throw new RequestError(400, 'Mật khẩu nhập lại chưa khớp.');
    } else if (!username || !validPassword(password)) {
      throw new RequestError(401, 'Tên đăng nhập hoặc mật khẩu chưa đúng.');
    }

    const wait = throttle(action, request.socket.remoteAddress);
    if (wait) {
      response.setHeader('Retry-After', wait);
      throw new RequestError(429, 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.');
    }
    if (activeHashes >= 2) {
      response.setHeader('Retry-After', '2');
      throw new RequestError(503, 'Máy chủ đang bận. Vui lòng thử lại sau.');
    }
    activeHashes += 1;
    try {
      if (action === 'register') {
        if (!(await store.register(username, password))) throw new RequestError(409, 'Tên đăng nhập này đã được sử dụng.');
        return json(response, 201, { message: 'Đã tạo tài khoản.' });
      }
      const newToken = await store.login(username, password, token);
      if (!newToken) throw new RequestError(401, 'Tên đăng nhập hoặc mật khẩu chưa đúng.');
      setSession(response, newToken);
      return json(response, 200, { user: store.sessionUser(newToken) });
    } finally {
      activeHashes -= 1;
    }
  }

  const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

    try {
      const host = request.headers.host;
      const { port } = server.address();
      const localHosts = [`127.0.0.1:${port}`, `localhost:${port}`];
      if (origin ? host !== origin.host : !localHosts.includes(host)) {
        return json(response, 400, { message: 'Tên máy chủ không hợp lệ.' });
      }

      const expectedOrigin = origin?.origin ?? `http://${host}`;
      const { pathname } = new URL(request.url, expectedOrigin);
      if (pathname.startsWith('/api/auth/')) return await authRoute(request, response, pathname, expectedOrigin);

      if (!['GET', 'HEAD'].includes(request.method)) {
        response.setHeader('Allow', 'GET, HEAD');
        return json(response, 405, { message: 'Phương thức không được hỗ trợ.' });
      }
      const file = pathname === '/' ? 'index.html' : pathname.slice(1);
      if (adminFiles.has(file)) {
        const user = store.sessionUser(readToken(request));
        if (!user && file === 'admin.html') {
          response.writeHead(303, { Location: '/login.html?next=%2Fadmin.html' }).end();
          return;
        }
        if (user?.role !== 'admin') return json(response, user ? 403 : 401, { message: 'Cần tài khoản quản trị viên để truy cập trang này.' });
      } else if (!publicFiles.has(file)) {
        return json(response, 404, { message: 'Không tìm thấy đường dẫn.' });
      }

      const contents = await readFile(join(root, file));
      response.writeHead(200, { 'Content-Type': contentTypes[file.split('.').at(-1)], 'Content-Length': contents.length });
      response.end(request.method === 'HEAD' ? undefined : contents);
    } catch (error) {
      request.resume();
      if (error instanceof RequestError) return json(response, error.status, { message: error.message });
      console.error(error);
      return json(response, 500, { message: 'Máy chủ gặp lỗi. Vui lòng thử lại.' });
    }
  });
  server.on('close', store.close);
  return server;
}

function run() {
  const [command, suppliedUsername] = process.argv.slice(2);
  const database = process.env.TAI_LIEU_HAY_DATABASE || defaultDatabase;
  if (command === 'grant-admin') {
    const username = normalizeUsername(suppliedUsername);
    if (!username) throw new Error('Cách dùng: node server.mjs grant-admin <tên-đăng-nhập>');
    const store = openAuthStore(database);
    try {
      if (!store.grantAdmin(username)) throw new Error('Tài khoản chưa tồn tại. Hãy đăng ký tài khoản trước.');
      console.log('Đã cấp vai trò quản trị viên. Đăng nhập lại để truy cập trang quản trị.');
    } finally {
      store.close();
    }
    return;
  }
  if (command) throw new Error('Lệnh không được hỗ trợ. Dùng node server.mjs để khởi động.');

  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT phải là số cổng hợp lệ.');
  createTaiLieuHay({ database, publicOrigin: process.env.TAI_LIEU_HAY_ORIGIN }).listen(port, '127.0.0.1', () => {
    console.log(`TaiLieuHay đang chạy tại ${process.env.TAI_LIEU_HAY_ORIGIN || `http://127.0.0.1:${port}`}`);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    run();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
