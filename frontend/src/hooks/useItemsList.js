import { useCallback, useEffect, useState } from 'react';
import { fetchItems } from '../services/items';

export const ITEMS_PAGE_SIZE = 10;

export function useItemsList(page, query) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchItems({
          page,
          limit: ITEMS_PAGE_SIZE,
          q: query,
        });

        if (active) {
          setData(result);
        }
      } catch (err) {
        if (active) {
          setError('Failed to load items. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [page, query, refreshKey]);

  return { data, loading, error, reload };
}
