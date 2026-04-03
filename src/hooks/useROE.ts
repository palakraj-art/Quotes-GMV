import { useState, useEffect } from 'react';
import type { ROESnapshot } from '@/types';
import { roeService } from '@/services/roeService';

export function useROE() {
  const [roe, setRoe] = useState<ROESnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchROE = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await roeService.fetchCurrentROE();
        setRoe(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch ROE');
      } finally {
        setLoading(false);
      }
    };

    fetchROE();
    
    // Refresh ROE every 5 minutes
    const interval = setInterval(fetchROE, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const refreshROE = async () => {
    try {
      setLoading(true);
      roeService.clearCache();
      const data = await roeService.fetchCurrentROE();
      setRoe(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh ROE');
    } finally {
      setLoading(false);
    }
  };

  return { roe, loading, error, refreshROE };
}
