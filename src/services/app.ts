import { config } from '@/config';
import { defaultAppContent } from '@/data/app';
import { fetchRemoteJson, isRecord, readCachedJson, writeCachedJson } from '@/services/remote';
import type { AppContent } from '@/types/app';

const hasStrings = (value: unknown, keys: readonly string[]) => isRecord(value) && keys.every((key) => typeof value[key] === 'string');
const isStringArray = (value: unknown): value is readonly string[] => Array.isArray(value) && value.every((item) => typeof item === 'string');

const isAppContent = (value: unknown): value is AppContent => {
  if (!isRecord(value)) return false;
  const content = value as Partial<AppContent>;
  return hasStrings(content.brand, ['title', 'shortName', 'logoUrl'])
    && hasStrings(content.navigation, ['competition', 'club', 'contact', 'more'])
    && hasStrings(content.competition, ['eyebrow', 'nextMatch', 'versus', 'noUpcoming', 'loading', 'teamFallback', 'selectTeam', 'pickerTitle', 'resultSummary', 'previous', 'next', 'noRound', 'noResults', 'noCalendar', 'noTeams', 'localLabel', 'awayLabel', 'round', 'played', 'upcomingLabel', 'refreshError', 'cacheNotice'])
    && isRecord(content.competition)
    && hasStrings(content.competition.menu, ['upcoming', 'standings', 'results', 'calendar', 'teams'])
    && isStringArray(content.competition.tableHeaders)
    && content.competition.tableHeaders.length >= 9
    && hasStrings(content.club, ['eyebrow', 'kicker', 'foundedYear', 'historyTitle', 'historyCardTitle', 'communityTitle', 'recognitionLabel', 'recognitionText'])
    && isRecord(content.club)
    && isStringArray(content.club.communityParagraphs)
    && hasStrings(content.contact, ['eyebrow', 'title', 'copy', 'phone', 'email', 'address', 'website', 'socialTitle', 'socialInstagram', 'socialFacebook', 'socialYoutube', 'websiteValue', 'unavailable', 'openErrorTitle', 'openErrorCopy'])
    && hasStrings(content.history, ['eyebrow', 'title', 'foundedYear', 'featureMark', 'featureTitle', 'featureCopy', 'nextTitle', 'nextCopy'])
    && hasStrings(content.more, ['eyebrow', 'indexTitle', 'indexIntro', 'notFound', 'back', 'defaultLinkLabel']);
};

const mergeAppContent = (value: unknown): AppContent | undefined => {
  if (!isRecord(value)) return undefined;
  const result = {
    ...defaultAppContent,
    ...value,
    brand: { ...defaultAppContent.brand, ...(isRecord(value.brand) ? value.brand : {}) },
    navigation: { ...defaultAppContent.navigation, ...(isRecord(value.navigation) ? value.navigation : {}) },
    competition: {
      ...defaultAppContent.competition,
      ...(isRecord(value.competition) ? value.competition : {}),
      menu: {
        ...defaultAppContent.competition.menu,
        ...(isRecord(value.competition) && isRecord(value.competition.menu) ? value.competition.menu : {}),
      },
    },
    club: { ...defaultAppContent.club, ...(isRecord(value.club) ? value.club : {}) },
    contact: { ...defaultAppContent.contact, ...(isRecord(value.contact) ? value.contact : {}) },
    history: { ...defaultAppContent.history, ...(isRecord(value.history) ? value.history : {}) },
    more: { ...defaultAppContent.more, ...(isRecord(value.more) ? value.more : {}) },
  };
  return isAppContent(result) ? result : undefined;
};

export async function loadAppContent(): Promise<AppContent> {
  if (config.appContentUrl) {
    try {
      const remote = mergeAppContent(await fetchRemoteJson(config.appContentUrl));
      if (remote) {
        await writeCachedJson(config.appContentCacheKey, remote);
        return remote;
      }
    } catch {
      // The cache and bundled defaults keep the app usable offline.
    }
  }

  const cached = await readCachedJson(config.appContentCacheKey, (value): value is AppContent => Boolean(mergeAppContent(value)));
  if (cached) return mergeAppContent(cached) ?? defaultAppContent;
  return defaultAppContent;
}
