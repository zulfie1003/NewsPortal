import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Admin from '../models/Admin.js';
import { clearSessionCookieOptions, createToken, passwordsMatch, requireAdmin, sessionCookieName, sessionCookieOptions } from '../auth.js';
import { requestOriginIsAllowed } from '../config/origin.js';

const router = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const sameOrigin = (req, res, next) => {
  if (requestOriginIsAllowed(req)) return next();
  return res.status(403).json({ error: 'Cross-site requests are not allowed.' });
};

router.post('/login', sameOrigin, loginLimit, async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const admin = email && password && await Admin.findOne({ email }).select('+passwordHash');
    if (!admin || !await passwordsMatch(password, admin.passwordHash))
      return res.status(401).json({ error: 'Invalid email or password.' });
    res.set('Cache-Control', 'no-store');
    res.cookie(sessionCookieName, createToken(admin), sessionCookieOptions());
    return res.json({ admin: { email: admin.email, name: admin.name } });
  } catch (error) { next(error); }
});

router.get('/me', requireAdmin, (req, res) => { res.set('Cache-Control', 'no-store'); res.json({ email: req.admin.email, name: req.admin.name }); });
router.post('/logout', sameOrigin, (req, res) => {
  res.clearCookie(sessionCookieName, clearSessionCookieOptions());
  res.status(204).end();
});
export default router;
