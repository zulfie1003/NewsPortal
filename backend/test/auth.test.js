import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import Admin from '../models/Admin.js';
import authRoutes from '../routes/auth.js';
import { createToken, hashPassword, isStrongPassword, readToken, sessionCookieOptions } from '../auth.js';
import { requestOriginIsAllowed } from '../config/origin.js';

process.env.JWT_SECRET = 'a-production-test-secret-that-is-at-least-32-characters';

test('signed admin sessions can be read and tampering is rejected', () => {
  const token = createToken({ _id: '507f1f77bcf86cd799439011', email: 'admin@example.com' });
  assert.equal(readToken(token).email, 'admin@example.com');
  assert.equal(readToken(`${token}x`), null);
});

test('production sessions use secure, HttpOnly, same-site cookies', () => {
  const prior = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const options = sessionCookieOptions();
  process.env.NODE_ENV = prior;
  assert.deepEqual({ httpOnly: options.httpOnly, secure: options.secure, sameSite: options.sameSite, path: options.path }, { httpOnly: true, secure: true, sameSite: 'strict', path: '/api' });
});

test('initial admin passwords require a strong passphrase', () => {
  assert.equal(isStrongPassword('short'), false);
  assert.equal(isStrongPassword('alllowercasepassword1'), false);
  assert.equal(isStrongPassword('StrongPassword123'), true);
});

test('configured frontend origin is permitted and unknown origins are rejected', () => {
  const prior = process.env.FRONTEND_ORIGIN;
  process.env.FRONTEND_ORIGIN = 'https://ct-news-frontend.onrender.com';
  const request = (origin) => ({ protocol: 'https', get: (name) => name === 'origin' ? origin : 'ct-news-backend.onrender.com' });
  assert.equal(requestOriginIsAllowed(request('https://ct-news-frontend.onrender.com')), true);
  assert.equal(requestOriginIsAllowed(request('https://attacker.example')), false);
  process.env.FRONTEND_ORIGIN = prior;
});

test('login, session persistence, and logout work with first-party Strict cookies', async () => {
  const originalFindOne = Admin.findOne;
  const originalFindById = Admin.findById;
  const passwordHash = await hashPassword('StrongPassword123');
  const admin = { _id: '507f1f77bcf86cd799439011', email: 'admin@example.com', name: 'CT News Admin', passwordHash };
  Admin.findOne = () => ({ select: async () => admin });
  Admin.findById = () => ({ lean: async () => admin });
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address();
    const origin = `http://127.0.0.1:${port}`;
    const login = await fetch(`${origin}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin },
      body: JSON.stringify({ email: admin.email, password: 'StrongPassword123' }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie').split(';')[0];
    assert.match(cookie, /^ct_news_admin_session=/);
    const me = await fetch(`${origin}/api/auth/me`, { headers: { Cookie: cookie } });
    assert.equal(me.status, 200);
    assert.deepEqual(await me.json(), { email: admin.email, name: admin.name });
    const logout = await fetch(`${origin}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie, Origin: origin } });
    assert.equal(logout.status, 204);
    assert.match(logout.headers.get('set-cookie'), /ct_news_admin_session=;/);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    Admin.findOne = originalFindOne;
    Admin.findById = originalFindById;
  }
});
