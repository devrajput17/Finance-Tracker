import { pool } from '../config/db.js';

export async function createUser({ name, email, password_hash, role = 'user' }) {
  const q = `INSERT INTO users(name, email, password_hash, role)
             VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at`;
  const { rows } = await pool.query(q, [name, email, password_hash, role]);
  return rows[0];
}

export async function findUserByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

export async function findUserById(id) {
  const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function listUsers() {
  const { rows } = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
  return rows;
}

export async function updateUserRole(id, role) {
  const { rows } = await pool.query('UPDATE users SET role=$2 WHERE id=$1 RETURNING id, name, email, role', [id, role]);
  return rows[0];
}
