import { z } from 'zod';
import * as Txns from '../services/transactions.service.js';
import { getPagination, buildOrderBy } from '../utils/pagination.js';

const baseTxn = z.object({
  category_id: z.number().int().optional(),
  type: z.enum(['income','expense']),
  amount: z.number().nonnegative(),
  description: z.string().optional().nullable(),
  occurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
});

const createSchema = { body: baseTxn };
const updateSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: baseTxn
};

const getSchema = { params: z.object({ id: z.string().uuid() }) };

const listQuerySchema = {
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    sortBy: z.string().optional(),
    userId: z.string().uuid().optional(),
    type: z.enum(['income','expense']).optional(),
    categoryId: z.string().optional(),
    minAmount: z.string().optional(),
    maxAmount: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    q: z.string().optional(),
  })
};

export const schemas = { createSchema, updateSchema, getSchema, listQuerySchema };

export async function create(req, res, next) {
  try {
    if (req.user.role === 'read-only') return res.status(403).json({ error: 'Read-only users cannot create transactions' });
    const dto = req.body;
    const data = await Txns.createTxn(req.user.id, dto);
    res.status(201).json(data);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    if (req.user.role === 'read-only') return res.status(403).json({ error: 'Read-only users cannot update transactions' });
    const data = await Txns.updateTxn(req.user.id, req.params.id, req.body);
    res.json(data);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    if (req.user.role === 'read-only') return res.status(403).json({ error: 'Read-only users cannot delete transactions' });
    const data = await Txns.deleteTxn(req.user.id, req.params.id);
    res.json(data);
  } catch (e) { next(e); }
}

export async function getOne(req, res, next) {
  try {
    const data = await Txns.getTxn(req.user.id, req.params.id, req.user.role);
    res.json(data);
  } catch (e) { next(e); }
}

export async function list(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { field, dir } = buildOrderBy(req.query.sortBy);
    const filters = {
      type: req.query.type,
      categoryId: req.query.categoryId,
      minAmount: req.query.minAmount,
      maxAmount: req.query.maxAmount,
      from: req.query.from,
      to: req.query.to,
      q: req.query.q
    };
    const query = { page, limit, offset, field, dir, filters, userId: req.query.userId };
    const result = await Txns.listTxns(req.user.id, req.user.role, query);
    res.json({ page, limit, total: result.total, rows: result.rows });
  } catch (e) { next(e); }
}
