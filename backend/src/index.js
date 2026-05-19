import app from './app.js';
import { connectDB } from './config/db.js';
import { redis, healthCheck } from './config/redis.js';
import { ENV } from './config/env.js';
import { logger } from './utils/logger.js';

let server;

const bootstrap = async () => {
  try {
    logger.info(`Starting in ${ENV.NODE_ENV} mode...`);

    await connectDB();
    logger.info('Database connected');

    const redisHealth = await healthCheck();
    if (redisHealth.connected) {
      logger.info('Redis connected');
    } else {
      logger.warn(`Redis warning: ${redisHealth.message}`);
    }

    server = app.listen(ENV.PORT, () => {
      logger.info(`Server running on http://localhost:${ENV.PORT}`);
    });

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (err) {
    logger.fatal(err, 'Fatal error during bootstrap');
    process.exit(1);
  }
};

const gracefulShutdown = async () => {
  logger.info('Graceful shutdown initiated...');

  if (server) {
    server.close(async () => {
      logger.info('Server closed');

      try {
        await redis.quit();
        logger.info('Redis connection closed');
      } catch (err) {
        logger.error(err, 'Redis shutdown error');
      }

      process.exit(0);
    });

    setTimeout(() => {
      logger.error('Forced exit after 10s');
      process.exit(1);
    }, 10000);
  }
};

process.on('uncaughtException', (err) => {
  logger.fatal(err, 'Uncaught Exception');
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Unhandled Rejection');
  process.exit(1);
});

bootstrap();
