import { Router } from 'express';
import SiteSettings from '../models/SiteSettings.js';
import { siteDefaults } from '../config/siteDefaults.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const settings = await SiteSettings.findOne({ key: 'site' }).select('founder coFounder mission vision social').lean();
    res.set('Cache-Control', 'public, max-age=300');
    res.json(settings || siteDefaults);
  } catch (error) { next(error); }
});

export default router;
