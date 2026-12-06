import { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');

export default function usePublicCollection(collection) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const retry = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCollection() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/api/${collection}`, {
          signal: controller.signal,
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok || payload.success !== true || !Array.isArray(payload.data)) {
          throw new Error(payload.message || `Could not load ${collection}.`);
        }

        setData(payload.data);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setData([]);
          setError(loadError.message || `Could not load ${collection}.`);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCollection();
    return () => controller.abort();
  }, [collection, refreshKey]);

  return { data, loading, error, retry };
}
