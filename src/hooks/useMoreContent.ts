import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';

import { moreSections, type MoreSection } from '@/data/more';
import { loadMoreContent } from '@/services/more';

export function useMoreContent() {
  const [sections, setSections] = useState<readonly MoreSection[]>(moreSections);
  const mounted = useRef(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    const content = await loadMoreContent();
    if (mounted.current && currentRequest === requestId.current) setSections(content.sections);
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

  return { sections };
}
