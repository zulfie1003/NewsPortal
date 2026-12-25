import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import ContactMessage from '../models/ContactMessage.js';

const router = Router();
const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', contactLimit, async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const sender = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!name || !email.test(sender) || !message) return res.status(400).json({ error: 'Please provide a name, valid email address, and message.' });
    await ContactMessage.create({ name, email: sender, message });
    return res.status(201).json({ message: 'Thank you. Your message has been sent.' });
  } catch (error) { next(error); }
});

export default router;
