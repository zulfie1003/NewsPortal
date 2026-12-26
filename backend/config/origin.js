function configuredOrigins() {
  return String(process.env.FRONTEND_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

export function requestOriginIsAllowed(req) {
  const origin = req.get('origin');
  if (!origin) return true;
  try {
    const normalized = new URL(origin).origin;
    const requestOrigin = `${req.protocol}://${req.get('host')}`;
    return normalized === requestOrigin || configuredOrigins().includes(normalized);
  } catch { return false; }
}

export function cors(req, res, next) {
  const origin = req.get('origin');
  if (origin && requestOriginIsAllowed(req)) {
    res.set('Access-Control-Allow-Origin', new URL(origin).origin);
    res.set('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.vary('Origin');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
}
