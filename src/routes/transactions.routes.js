import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as TxnCtl from '../controllers/transactions.controller.js';
import { txnLimiter } from '../config/rateLimiters.js';

const router = Router();

router.use(requireAuth);

router.get('/', txnLimiter, validate(TxnCtl.schemas.listQuerySchema), TxnCtl.list);
router.get('/:id', txnLimiter, validate(TxnCtl.schemas.getSchema), TxnCtl.getOne);
router.post('/', txnLimiter, validate(TxnCtl.schemas.createSchema), TxnCtl.create);
router.put('/:id', txnLimiter, validate(TxnCtl.schemas.updateSchema), TxnCtl.update);
router.delete('/:id', txnLimiter, validate(TxnCtl.schemas.getSchema), TxnCtl.remove);

export default router;
