import Redis from 'ioredis';
import { ENV } from './env.js';

let redis;
let isRedisAvailable = false;

try {
  redis = new Redis(ENV.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy: (times) => {
      if (times > 3) return null; // Stop retrying after 3 attempts
      return Math.min(times * 200, 2000);
    },
  });

  redis.on('connect', () => {
    isRedisAvailable = true;
    console.log('[Redis] Connected');
  });

  redis.on('ready', () => {
    isRedisAvailable = true;
    console.log('[Redis] Ready');
  });

  redis.on('error', () => {
    isRedisAvailable = false;
  });

  redis.on('end', () => {
    isRedisAvailable = false;
  });

  redis.connect().catch(() => {
    console.warn('[Redis] Not available — running without cache');
  });
} catch {
  console.warn('[Redis] Failed to initialize — running without cache');
}

// Cache-safe wrapper: returns null on failure, never throws
const safeRedis = {
  async get(key) {
    if (!isRedisAvailable) return null;
    try { return await redis.get(key); } catch { return null; }
  },
  async setex(key, ttl, value) {
    if (!isRedisAvailable) return;
    try { await redis.setex(key, ttl, value); } catch { /* skip */ }
  },
  async del(...keys) {
    if (!isRedisAvailable) return;
    try { await redis.del(...keys); } catch { /* skip */ }
  },
  async keys(pattern) {
    if (!isRedisAvailable) return [];
    try { return await redis.keys(pattern); } catch { return []; }
  },
  async quit() {
    if (redis) {
      try { await redis.quit(); } catch { /* skip */ }
    }
  },
  async ping() {
    if (!isRedisAvailable) throw new Error('Redis not available');
    return redis.ping();
  },
};

export { safeRedis as redis };

export const healthCheck = async () => {
  try {
    await safeRedis.ping();
    return { connected: true, message: 'Redis is healthy' };
  } catch {
    return { connected: false, message: 'Redis not available (caching disabled)' };
  }
};
