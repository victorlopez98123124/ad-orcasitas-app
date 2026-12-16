import { AppState } from 'react-native';
import { useCallback, useEffect, useState } from 'react';

import { loadCompetitionData } from '@/services/competition';
import type { CompetitionData, CompetitionLoadResult } from '@/types/competition';

export function useCompetition() {
  const [result, setResult] = useState<CompetitionLoadResult>({
    data: { teams: [] },
    source: 'fallback',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const next = await loadCompetitionData();
      setResult(next);
      setError(next.source === 'fallback');
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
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
