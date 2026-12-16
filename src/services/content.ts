import AsyncStorage from '@react-native-async-storage/async-storage';

import { config } from '@/config';
import { defaultClubContent } from '@/data/club';
import type { ClubContent } from '@/types/content';

const isClubContent = (value: unknown): value is ClubContent => {
  if (!value || typeof value !== 'object') return false;
  const content = value as Partial<ClubContent>;
  return typeof content.clubName === 'string'
    && typeof content.description === 'string'
    && typeof content.address === 'string'
    && typeof content.phone === 'string'
    && typeof content.email === 'string';
};

export async function loadClubContent(): Promise<ClubContent> {
  if (config.clubContentUrl) {
    try {
      const response = await fetch(config.clubContentUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const remote: unknown = await response.json();
      if (isClubContent(remote)) {
        await AsyncStorage.setItem(config.clubContentCacheKey, JSON.stringify(remote));
        return remote;
      }
    } catch {
      // The cache and bundled content keep the first prototype usable offline.
    }
  }

  const cached = await AsyncStorage.getItem(config.clubContentCacheKey);
  if (cached) {
    const parsed: unknown = JSON.parse(cached);
    if (isClubContent(parsed)) return parsed;
  }
  return defaultClubContent;
}
