import { z } from 'zod';
import * as Categories from '../services/categories.service.js';
import { cacheSet } from '../middleware/cache.js';

const upsertSchema = {
  body: z.object({ name: z.string().min(2) }),
  params: z.object({ id: z.string().regex(/^\d+$/).transform(Number) }).partial()
};

export const schemas = { upsertSchema };

export async function list(req, res, next) {
  try {
    const data = await Categories.getCategories();
    await cacheSet(res, data);
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function create(req, res, next) {
  try {
    const data = await Categories.addCategory(req.body.name);
    res.status(201).json(data);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const data = await Categories.editCategory(req.params.id, req.body.name);
    res.json(data);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const data = await Categories.removeCategory(req.params.id);
    res.json(data);
  } catch (e) { next(e); }
}
