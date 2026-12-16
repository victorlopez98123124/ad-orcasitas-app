import { AppState } from 'react-native';
import { useCallback, useEffect, useState } from 'react';

import { moreSections, type MoreSection } from '@/data/more';
import { loadMoreContent } from '@/services/more';

export function useMoreContent() {
  const [sections, setSections] = useState<readonly MoreSection[]>(moreSections);

  const refresh = useCallback(async () => {
    const content = await loadMoreContent();
    setSections(content.sections);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const content = await loadMoreContent();
      if (active) setSections(content.sections);
    };
    void load();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [refresh]);

  return { sections };
}
