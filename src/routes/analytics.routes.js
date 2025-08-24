import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { analyticsLimiter } from '../config/rateLimiters.js';
import { cacheGet } from '../middleware/cache.js';
import { analyticsKey } from '../services/cache.service.js';
import * as AnalyticsCtl from '../controllers/analytics.controller.js';

const router = Router();

// All roles can view analytics, cached for 15 minutes per user
router.get('/overview',
  requireAuth,
  analyticsLimiter,
  cacheGet(15 * 60, (req) => analyticsKey(req.user.id)),
  AnalyticsCtl.overview
);

export default router;
