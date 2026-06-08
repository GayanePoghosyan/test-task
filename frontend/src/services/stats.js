export async function fetchStats() {
  const res = await fetch('/api/stats');
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.message || 'Failed to load stats');
  }

  return body;
}
