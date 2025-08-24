import { Router } from 'express';
import { allowRoles } from '../middleware/rbac.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as UsersCtl from '../controllers/users.controller.js';

const router = Router();

router.use(requireAuth, allowRoles('admin'));
router.get('/', UsersCtl.listUsers);
router.get('/:id', UsersCtl.getUser);
router.patch('/:id/role', validate(UsersCtl.schemas.setRoleSchema), UsersCtl.setRole);

export default router;
