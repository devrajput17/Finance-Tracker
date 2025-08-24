import { z } from 'zod';
import * as Auth from '../services/auth.service.js';

const registerSchema = {
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['admin','user','read-only']).optional()
  })
};

const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  })
};

export const schemas = { registerSchema, loginSchema };

export async function register(req, res, next) {
  try {
    const result = await Auth.register(req.body);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const result = await Auth.login(req.body);
    res.json(result);
  } catch (e) {
    next(e);
  }
}
