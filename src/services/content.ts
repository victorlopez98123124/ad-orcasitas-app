import { config } from '@/config';
import { defaultClubContent } from '@/data/club';
import { fetchRemoteJson, isRecord, readCachedJson, writeCachedJson } from '@/services/remote';
import type { ClubContent } from '@/types/content';

const isClubContent = (value: unknown): value is ClubContent => {
  if (!isRecord(value)) return false;
  const content = value as Partial<ClubContent>;
  return typeof content.clubName === 'string'
    && typeof content.shortName === 'string'
    && typeof content.motto === 'string'
    && typeof content.description === 'string'
    && typeof content.historySummary === 'string'
    && typeof content.address === 'string'
    && typeof content.phone === 'string'
    && typeof content.email === 'string'
    && typeof content.mapQuery === 'string'
    && typeof content.website === 'string'
    && isRecord(content.social)
    && typeof content.social.instagram === 'string'
    && typeof content.social.facebook === 'string'
    && typeof content.social.youtube === 'string';
};

const mergeClubContent = (value: unknown): ClubContent | undefined => {
  if (!isRecord(value)) return undefined;
  const content = {
    ...defaultClubContent,
    ...value,
    social: {
      ...defaultClubContent.social,
      ...(isRecord(value.social) ? value.social : {}),
    },
  };
  return isClubContent(content) ? content : undefined;
};

export async function loadClubContent(): Promise<ClubContent> {
  if (config.clubContentUrl) {
    try {
      const remote = mergeClubContent(await fetchRemoteJson(config.clubContentUrl));
      if (remote) {
        await writeCachedJson(config.clubContentCacheKey, remote);
        return remote;
      }
    } catch {
      // The cache and bundled content keep the first prototype usable offline.
    }
  }

  const cached = await readCachedJson(config.clubContentCacheKey, isClubContent);
  if (cached) return mergeClubContent(cached) ?? defaultClubContent;
  return defaultClubContent;
}
