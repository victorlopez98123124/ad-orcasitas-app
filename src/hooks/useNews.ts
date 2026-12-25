import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { defaultNewsContent } from '@/data/news';
import { loadNewsContent } from '@/services/news';
import type { NewsContent } from '@/types/news';

export function useNews() {
  const [content, setContent] = useState<NewsContent>(defaultNewsContent);
  const mounted = useRef(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const remote = await loadNewsContent();
    if (mounted.current && currentRequest === requestId.current) setContent(remote);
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

  return { ...content, refresh };
}
