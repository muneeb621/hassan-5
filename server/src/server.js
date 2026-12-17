import http from 'node:http';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { initRealtime } from './sockets/index.js';
import { seedDatabase } from './seed/seed.js';

async function start() {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);
  initRealtime(server);

  await seedDatabase();

  const port = env.port || 5000;
  const mode = String(env.nodeEnv || 'development');

  server.listen(port, () => {
    console.log('');
    console.log('  ╭──────────────────────────────────────────────╮');
    console.log('  │  EventSphere API                             │');
    console.log(`  │  http://localhost:${String(port).padEnd(27)}│`);
    console.log(`  │  mode: ${mode.padEnd(37)}│`);
    console.log('  ╰──────────────────────────────────────────────╯');
    console.log('');
  });

  // Handle server startup errors (e.g., EADDRINUSE port already in use)
  server.on('error', (err) => {
    console.error('[server] HTTP server error:', err);
    process.exit(1);
  });

  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`\n[server] ${signal} received — shutting down`);

    // Force exit after 10 seconds if open connections hang
    const forceExit = setTimeout(() => {
      console.error('[server] Forced shutdown due to hanging connections');
      process.exit(1);
    }, 10000);
    forceExit.unref();

    server.close(async () => {
      try {
        await disconnectDB();
        process.exit(0);
      } catch (err) {
        console.error('[server] Error disconnecting DB:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('[server] unhandled rejection:', reason);
  });
}

start().catch((error) => {
  console.error('[server] failed to start:', error);
  process.exit(1);
});