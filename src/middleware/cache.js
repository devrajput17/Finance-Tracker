import { redis } from '../config/redis.js';

export function cacheGet(ttlSeconds, keyBuilder) {
  return async (req, res, next) => {
    const key = keyBuilder(req);
    try {
      const cached = await redis.get(key);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return res.json(JSON.parse(cached));
      }
      res.locals.cacheKey = key;
      res.locals.cacheTTL = ttlSeconds;
      res.set('X-Cache', 'MISS');
      return next();
    } catch (e) {
      return next(); // fail-open
    }
  };
}

export async function cacheSet(res, payload) {
  const key = res.locals.cacheKey;
  const ttl = res.locals.cacheTTL;
  if (!key || !ttl) return;
  try {
    await redis.setex(key, ttl, JSON.stringify(payload));
  } catch {}
}

export async function cacheDel(key) {
  try { await redis.del(key); } catch {}
}
