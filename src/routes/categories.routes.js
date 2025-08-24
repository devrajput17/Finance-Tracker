import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { allowRoles } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import * as CatCtl from '../controllers/categories.controller.js';
import { cacheGet } from '../middleware/cache.js';
import { categoriesKey } from '../services/cache.service.js';

const router = Router();

// All roles can read categories (cached 1 hour)
router.get('/', requireAuth, cacheGet(60 * 60, () => categoriesKey()), CatCtl.list);

// Admin can manage categories
router.post('/', requireAuth, allowRoles('admin'), validate(CatCtl.schemas.upsertSchema), CatCtl.create);
router.put('/:id', requireAuth, allowRoles('admin'), validate(CatCtl.schemas.upsertSchema), CatCtl.update);
router.delete('/:id', requireAuth, allowRoles('admin'), CatCtl.remove);

export default router;
