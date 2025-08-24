import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { redis } from './config/redis.js';
import { logger } from './config/logger.js';

const server = app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}`);
  logger.info(`Swagger docs on http://localhost:${env.port}/api/docs`);
});

const shutdown = (sig) => async () => {
  logger.info(`Received ${sig}, shutting down...`);
  server.close(() => logger.info('HTTP server closed'));
  await pool.end();
  redis.disconnect();
  process.exit(0);
};

process.on('SIGINT', shutdown('SIGINT'));
process.on('SIGTERM', shutdown('SIGTERM'));
