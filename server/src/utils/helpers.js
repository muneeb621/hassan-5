export function getPagination(query = {}, defaults = {}) {
  const hardLimit = defaults.limit || 12;
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, Number.parseInt(query.limit, 10) || hardLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginated(items, total, { page, limit }) {
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
      hasNext: page * limit < total,
    },
  };
}

export const slugify = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
