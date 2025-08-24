import { createUser, findUserByEmail } from '../models/user.model.js';
import { comparePassword, hashPassword } from '../utils/passwords.js';
import { signJwt } from '../utils/jwt.js';

export async function register({ name, email, password, role }) {
  const existing = await findUserByEmail(email);
  if (existing) throw Object.assign(new Error('Email already registered'), { status: 409 });
  const password_hash = await hashPassword(password);
  const user = await createUser({ name, email, password_hash, role });
  const token = signJwt({ id: user.id, email: user.email, role: user.role });
  return { user, token };
}

export async function login({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  const ok = await comparePassword(password, user.password_hash);
  if (!ok) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  const token = signJwt({ id: user.id, email: user.email, role: user.role });
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token };
}
