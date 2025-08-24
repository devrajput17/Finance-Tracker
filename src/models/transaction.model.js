import { pool } from '../config/db.js';
import { buildFilters } from '../utils/sql.js';

export async function createTransaction({ user_id, category_id, type, amount, description, occurred_on }) {
  const q = `INSERT INTO transactions(user_id, category_id, type, amount, description, occurred_on)
             VALUES ($1,$2,$3,$4,$5,$6)
             RETURNING id, user_id, category_id, type, amount, description, occurred_on, created_at, updated_at`;
  const { rows } = await pool.query(q, [user_id, category_id || null, type, amount, description || null, occurred_on]);
  return rows[0];
}

export async function updateTransaction(id, user_id, { category_id, type, amount, description, occurred_on }) {
  const q = `UPDATE transactions SET category_id=$3, type=$4, amount=$5, description=$6, occurred_on=$7, updated_at=now()
             WHERE id=$1 AND user_id=$2
             RETURNING id, user_id, category_id, type, amount, description, occurred_on, created_at, updated_at`;
  const { rows } = await pool.query(q, [id, user_id, category_id || null, type, amount, description || null, occurred_on]);
  return rows[0];
}

export async function deleteTransaction(id, user_id) {
  const q = 'DELETE FROM transactions WHERE id=$1 AND user_id=$2';
  const { rowCount } = await pool.query(q, [id, user_id]);
  return rowCount > 0;
}

export async function getTransaction(id, user_id, isAdmin = false) {
  const params = [id];
  let q = `SELECT t.*, c.name as category_name FROM transactions t
           LEFT JOIN categories c ON c.id = t.category_id
           WHERE t.id=$1`;
  if (!isAdmin) {
    q += ' AND t.user_id=$2';
    params.push(user_id);
  }
  const { rows } = await pool.query(q, params);
  return rows[0] || null;
}

export async function listTransactions(user_id, isAdmin, query) {
  const { page, limit, offset } = query;
  const { field, dir } = query;
  const { where, params } = buildFilters(query.filters || {});
  const base = `FROM transactions t
                LEFT JOIN categories c ON c.id = t.category_id
                WHERE ${isAdmin && query.userId ? 't.user_id = $1' : 't.user_id = $1'}${where}`;
  const allParams = [isAdmin && query.userId ? query.userId : user_id, ...params];
  const listQ = `SELECT t.*, c.name as category_name ${base}
                 ORDER BY ${field} ${dir}
                 LIMIT $${allParams.length + 1} OFFSET $${allParams.length + 2}`;
  const countQ = `SELECT COUNT(*) ${base}`;
  const listParams = [...allParams, limit, offset];
  const [list, count] = await Promise.all([
    pool.query(listQ, listParams),
    pool.query(countQ, allParams),
  ]);
  return { rows: list.rows, total: Number(count.rows[0].count) };
}

export async function aggregateAnalytics(user_id) {
  const q1 = `SELECT date_trunc('month', occurred_on) AS month,
                     SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS income,
                     SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS expense
              FROM transactions WHERE user_id=$1
              GROUP BY 1 ORDER BY 1`;

  const q2 = `SELECT c.name, SUM(t.amount) AS total
              FROM transactions t LEFT JOIN categories c ON c.id=t.category_id
              WHERE t.user_id=$1 AND t.type='expense'
              GROUP BY c.name ORDER BY total DESC`;

  const q3 = `SELECT
               SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
               SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expense
              FROM transactions WHERE user_id=$1`;

  const [m, cat, ie] = await Promise.all([
    pool.query(q1, [user_id]),
    pool.query(q2, [user_id]),
    pool.query(q3, [user_id]),
  ]);

  return {
    monthly: m.rows,
    byCategory: cat.rows,
    totals: ie.rows[0],
  };
}
