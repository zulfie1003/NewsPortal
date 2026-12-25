import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureInitialAdmin } from './auth.js';
await connectDB();
await ensureInitialAdmin();
const port = Number(process.env.PORT || 5001);
const server = app.listen(port, '127.0.0.1', () => console.log(`API running at http://127.0.0.1:${port}`));

let isShuttingDown = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    const forceExit = setTimeout(() => process.exit(1), 5000);
    server.close(() => { clearTimeout(forceExit); process.exit(0); });
  });
}
