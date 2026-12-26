import crypto from 'node:crypto';
import { promisify } from 'node:util';
import Admin from './models/Admin.js';

const scrypt = promisify(crypto.scrypt);
const tokenLifetime = 60 * 60 * 8;

export const sessionCookieName = 'ct_news_admin_session';

export function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 16 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
}

function secret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
    throw new Error('JWT_SECRET must be at least 32 characters long.');
  return process.env.JWT_SECRET;
}

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const decode = (value) => JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
const sign = (value) => crypto.createHmac('sha256', secret()).update(value).digest('base64url');

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = (await scrypt(password, salt, 64)).toString('hex');
  return `${salt}:${hash}`;
}

export async function passwordsMatch(password, storedHash) {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const actual = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export function createToken(admin) {
  const now = Math.floor(Date.now() / 1000);
  const payload = encode({ sub: String(admin._id), email: admin.email, iat: now, exp: now + tokenLifetime });
  return `${payload}.${sign(payload)}`;
}

export function readToken(token) {
  const [payload, signature] = String(token || '').split('.');
  if (!payload || !signature) return null;
  const actual = Buffer.from(signature);
  const expected = Buffer.from(sign(payload));
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const claims = decode(payload);
    return claims.exp > Math.floor(Date.now() / 1000) ? claims : null;
  } catch { return null; }
}

function cookieValue(req, name) {
  const prefix = `${name}=`;
  return String(req.headers.cookie || '').split(/;\s*/).find((part) => part.startsWith(prefix))?.slice(prefix.length);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api',
    maxAge: tokenLifetime * 1000,
  };
}

export function clearSessionCookieOptions() {
  const { maxAge, ...options } = sessionCookieOptions();
  return options;
}

export async function requireAdmin(req, res, next) {
  const token = cookieValue(req, sessionCookieName) || req.get('authorization')?.replace(/^Bearer\s+/i, '');
  const claims = readToken(token);
  if (!claims) return res.status(401).json({ error: 'Authentication required.' });
  const admin = await Admin.findById(claims.sub).lean();
  if (!admin) return res.status(401).json({ error: 'Authentication required.' });
  req.admin = admin;
  next();
}

export async function ensureInitialAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
  if (!isStrongPassword(password)) throw new Error('ADMIN_PASSWORD must be at least 16 characters and include uppercase, lowercase, and a number.');
  if (!await Admin.exists({ email })) {
    await Admin.create({ email, passwordHash: await hashPassword(password) });
    console.log(`Created initial admin account for ${email}`);
  }
}
