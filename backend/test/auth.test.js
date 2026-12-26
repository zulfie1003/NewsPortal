import test from 'node:test';
import assert from 'node:assert/strict';
import { createToken, isStrongPassword, readToken, sessionCookieOptions } from '../auth.js';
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
