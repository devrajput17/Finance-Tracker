export function getPagination(query) {
  const page = Math.max(parseInt(query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || '10', 10), 1), 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

export function buildOrderBy(sortBy, allowed = ['occurred_on','amount','created_at']) {
  const [field, dir] = (sortBy || 'occurred_on.desc').split('.');
  const fieldSafe = allowed.includes(field) ? field : 'occurred_on';
  const dirSafe = dir === 'asc' ? 'ASC' : 'DESC';
  return { field: fieldSafe, dir: dirSafe };
}
