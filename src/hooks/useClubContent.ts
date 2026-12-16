import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { loadClubContent } from '@/services/content';
import { defaultClubContent } from '@/data/club';
import type { ClubContent } from '@/types/content';

export function useClubContent() {
  const [content, setContent] = useState<ClubContent>(defaultClubContent);
  const mounted = useRef(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const next = await loadClubContent();
    if (mounted.current && currentRequest === requestId.current) setContent(next);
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

  return content;
}
