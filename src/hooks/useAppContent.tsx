import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { defaultAppContent } from '@/data/app';
import { loadAppContent } from '@/services/app';
import type { AppContent } from '@/types/app';

const AppContentContext = createContext<AppContent>(defaultAppContent);

export function AppContentProvider({ children }: PropsWithChildren) {
  const [content, setContent] = useState<AppContent>(defaultAppContent);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const remote = await loadAppContent();
      if (active) setContent(remote);
    };
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return <AppContentContext.Provider value={content}>{children}</AppContentContext.Provider>;
}

export function useAppContent() {
  return useContext(AppContentContext);
}
