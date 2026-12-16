import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { loadCompetitionData } from '@/services/competition';
import type { CompetitionData, CompetitionLoadResult } from '@/types/competition';

export function useCompetition() {
  const [result, setResult] = useState<CompetitionLoadResult>({
    data: { teams: [] },
    source: 'fallback',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const mounted = useRef(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    if (!mounted.current) return;
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(false);
    try {
      const next = await loadCompetitionData();
      if (!mounted.current || currentRequest !== requestId.current) return;
      setResult(next);
      setError(next.source === 'fallback');
    } catch {
      if (!mounted.current || currentRequest !== requestId.current) return;
      setError(true);
    } finally {
      if (mounted.current && currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      mounted.current = false;
      requestId.current += 1;
      subscription.remove();
    };
  }, [refresh]);

  return {
    ...result,
    loading,
    error,
    refresh,
  };
}

export type CompetitionState = {
  data: CompetitionData;
  loading: boolean;
  error: boolean;
};
