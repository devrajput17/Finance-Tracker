// Helper for building parameterized SQL with optional filters safely
export function buildFilters({ type, categoryId, minAmount, maxAmount, from, to, q }) {
  const clauses = [];
  const params = [];

  if (type && ['income', 'expense'].includes(type)) {
    params.push(type);
    clauses.push(`type = $${params.length}`);
  }
  if (categoryId) {
    params.push(Number(categoryId));
    clauses.push(`category_id = $${params.length}`);
  }
  if (minAmount) {
    params.push(Number(minAmount));
    clauses.push(`amount >= $${params.length}`);
  }
  if (maxAmount) {
    params.push(Number(maxAmount));
    clauses.push(`amount <= $${params.length}`);
  }
  if (from) {
    params.push(from);
    clauses.push(`occurred_on >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    clauses.push(`occurred_on <= $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    clauses.push(`(description ILIKE $${params.length})`);
  }
  const where = clauses.length ? ' AND ' + clauses.join(' AND ') : '';
  return { where, params };
}
