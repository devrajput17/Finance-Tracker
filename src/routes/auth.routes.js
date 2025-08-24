import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import * as AuthCtl from '../controllers/auth.controller.js';
import { authLimiter } from '../config/rateLimiters.js';

const router = Router();

router.post('/register', authLimiter, validate(AuthCtl.schemas.registerSchema), AuthCtl.register);
router.post('/login', authLimiter, validate(AuthCtl.schemas.loginSchema), AuthCtl.login);

export default router;
