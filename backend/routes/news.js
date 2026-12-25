import { Router } from 'express';
import { list, flagged, detail } from '../controllers/news.js';
const r = Router();
const safe = (fn) => (req, res, next) => fn(req, res).catch(next);
r.get('/', safe(list));
for (const [path, flag] of [['breaking', 'isBreaking'], ['trending', 'isTrending'], ['featured', 'isFeatured']]) r.get('/' + path, safe(flagged(flag)));
r.get('/:slug', safe(detail));
export default r;
