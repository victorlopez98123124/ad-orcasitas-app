import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { defaultAppContent } from '@/data/app';
import { loadAppContent } from '@/services/app';
import type { AppContent } from '@/types/app';

const AppContentContext = createContext<AppContent>(defaultAppContent);

export function AppContentProvider({ children }: PropsWithChildren) {
  const [content, setContent] = useState<AppContent>(defaultAppContent);
  const mounted = useRef(false);
  const requestId = useRef(0);

  useEffect(() => {
    mounted.current = true;
    const refresh = async () => {
      const currentRequest = ++requestId.current;
      const remote = await loadAppContent();
      if (mounted.current && currentRequest === requestId.current) setContent(remote);
    };
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      mounted.current = false;
      requestId.current += 1;
      subscription.remove();
    };
  }, []);

  return <AppContentContext.Provider value={content}>{children}</AppContentContext.Provider>;
}

export function useAppContent() {
  return useContext(AppContentContext);
}
