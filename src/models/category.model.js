import { pool } from '../config/db.js';

export async function listCategories() {
  const { rows } = await pool.query('SELECT id, name, created_at FROM categories ORDER BY name');
  return rows;
}

export async function createCategory(name) {
  const { rows } = await pool.query('INSERT INTO categories(name) VALUES ($1) RETURNING id, name, created_at', [name]);
  return rows[0];
}

export async function updateCategory(id, name) {
  const { rows } = await pool.query('UPDATE categories SET name=$2 WHERE id=$1 RETURNING id, name, created_at', [id, name]);
  return rows[0];
}

export async function deleteCategory(id) {
  await pool.query('DELETE FROM categories WHERE id=$1', [id]);
}
