const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePositiveInt(value, fallback) {
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseListQuery(query) {
  const { page, limit, q } = query;
  return {
    page: parsePositiveInt(page, 1),
    limit: Math.min(parsePositiveInt(limit, DEFAULT_LIMIT), MAX_LIMIT),
    q: q,
  };
}


function filterByQuery(items, q) {
  if (!q) return items;
  const term = q.toLowerCase();
  return items.filter((item) => item.name.toLowerCase().includes(term));
}

function paginate(items, page, limit) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * limit;

  return {
    items: items.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

module.exports = {
  parseListQuery,
  filterByQuery,
  paginate,
};
