import { AppState } from 'react-native';
import { useCallback, useEffect, useState } from 'react';

import { loadClubContent } from '@/services/content';
import { defaultClubContent } from '@/data/club';
import type { ClubContent } from '@/types/content';

export function useClubContent() {
  const [content, setContent] = useState<ClubContent>(defaultClubContent);

  const refresh = useCallback(async () => {
    setContent(await loadClubContent());
  }, []);

  useEffect(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  return content;
}
