import * as Analytics from '../services/analytics.service.js';
import { cacheSet } from '../middleware/cache.js';

export async function overview(req, res, next) {
  try {
    const data = await Analytics.getAnalytics(req.user.id);
    await cacheSet(res, data);
    res.json(data);
  } catch (e) { next(e); }
}
