import AsyncStorage from '@react-native-async-storage/async-storage';

import { config } from '@/config';
import { defaultAppContent } from '@/data/app';
import type { AppContent } from '@/types/app';

const isStringRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object';
const hasStrings = (value: unknown, keys: readonly string[]) => isStringRecord(value) && keys.every((key) => typeof value[key] === 'string');
const isStringArray = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every((item) => typeof item === 'string');

const isAppContent = (value: unknown): value is AppContent => {
  if (!isStringRecord(value)) return false;
  const content = value as Partial<AppContent>;
  return hasStrings(content.brand, ['title', 'shortName', 'logoUrl'])
    && hasStrings(content.navigation, ['competition', 'club', 'contact', 'more'])
    && hasStrings(content.competition, ['eyebrow', 'nextMatch', 'versus', 'noUpcoming', 'loading', 'teamFallback', 'selectTeam', 'pickerTitle', 'resultSummary', 'previous', 'next', 'noRound', 'noResults', 'noCalendar', 'noTeams', 'round', 'played', 'upcomingLabel', 'refreshError', 'cacheNotice'])
    && isStringRecord(content.competition)
    && isStringRecord(content.competition.menu)
    && Object.values(content.competition.menu).every((item) => typeof item === 'string')
    && isStringArray(content.competition.tableHeaders)
    && hasStrings(content.club, ['eyebrow', 'kicker', 'foundedYear', 'historyTitle', 'historyCardTitle', 'communityTitle', 'recognitionLabel', 'recognitionText'])
    && isStringRecord(content.club)
    && isStringArray(content.club.communityParagraphs)
    && hasStrings(content.contact, ['eyebrow', 'title', 'copy', 'phone', 'email', 'address', 'website', 'socialTitle', 'unavailable', 'openErrorTitle', 'openErrorCopy'])
    && hasStrings(content.history, ['eyebrow', 'title', 'foundedYear', 'featureMark', 'featureTitle', 'featureCopy', 'nextTitle', 'nextCopy'])
    && hasStrings(content.more, ['eyebrow', 'indexTitle', 'indexIntro', 'notFound', 'back']);
};

const mergeAppContent = (value: unknown): AppContent | undefined => {
  if (!isStringRecord(value)) return undefined;
  const result = {
    ...defaultAppContent,
    ...value,
    brand: { ...defaultAppContent.brand, ...(isStringRecord(value.brand) ? value.brand : {}) },
    navigation: { ...defaultAppContent.navigation, ...(isStringRecord(value.navigation) ? value.navigation : {}) },
    competition: { ...defaultAppContent.competition, ...(isStringRecord(value.competition) ? value.competition : {}) },
    club: { ...defaultAppContent.club, ...(isStringRecord(value.club) ? value.club : {}) },
    contact: { ...defaultAppContent.contact, ...(isStringRecord(value.contact) ? value.contact : {}) },
    history: { ...defaultAppContent.history, ...(isStringRecord(value.history) ? value.history : {}) },
    more: { ...defaultAppContent.more, ...(isStringRecord(value.more) ? value.more : {}) },
  };
  return isAppContent(result) ? result : undefined;
};

export async function loadAppContent(): Promise<AppContent> {
  if (config.appContentUrl) {
    try {
      const response = await fetch(config.appContentUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const remote = mergeAppContent(await response.json());
      if (remote) {
        await AsyncStorage.setItem(config.appContentCacheKey, JSON.stringify(remote));
        return remote;
      }
    } catch {
      // The cache and bundled defaults keep the app usable offline.
    }
  }

  const cached = await AsyncStorage.getItem(config.appContentCacheKey);
  if (cached) {
    try {
      const parsed = mergeAppContent(JSON.parse(cached));
      if (parsed) return parsed;
    } catch {
      // Ignore malformed cached content and use the bundled defaults.
    }
  }
  return defaultAppContent;
}
