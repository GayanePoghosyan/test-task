export async function fetchItems({ page = 1, limit = 5, q = '' } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (q.trim()) {
    params.set('q', q.trim());
  }

  const res = await fetch(`/api/items?${params}`);
  const body = await res.json();

  if (!res.ok) {
    throw new Error(body.message || 'Failed to load items');
  }

  return body;
}

export async function fetchItemById(id) {
  const res = await fetch(`/api/items/${id}`);
  const body = await res.json();

  if (!res.ok) {
    throw new Error(body.message || 'Item not found');
  }

  return body;
}

export async function createItem({ name, category, price }) {
  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, category, price }),
  });
  const body = await res.json();

  if (!res.ok) {
    throw new Error(body.message || 'Failed to create item');
  }

  return body;
}
