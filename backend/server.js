import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { ensureInitialAdmin } from './auth.js';
await connectDB();
await ensureInitialAdmin();
const port = Number(process.env.PORT || 5001);
const host = process.env.HOST || '127.0.0.1';
const server = app.listen(port, host, () => console.log(`API running at http://${host}:${port}`));

let isShuttingDown = false;
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    const forceExit = setTimeout(() => process.exit(1), 5000);
    server.close(async () => {
      clearTimeout(forceExit);
      await disconnectDB();
      process.exit(0);
    });
  });
}
