import { config } from '@/config';
import { moreSections, type MoreAction, type MoreContent, type MoreMedia, type MoreSection } from '@/data/more';
import { fetchRemoteJson, isRecord, readCachedJson, writeCachedJson } from '@/services/remote';

const isSponsor = (value: unknown) => {
  if (!isRecord(value)) return false;
  const sponsor = value as { id?: unknown; name?: unknown; description?: unknown; benefits?: unknown; logoUrl?: unknown };
  return typeof sponsor.id === 'string'
    && typeof sponsor.name === 'string'
    && typeof sponsor.description === 'string'
    && Array.isArray(sponsor.benefits)
    && sponsor.benefits.every((benefit) => typeof benefit === 'string')
    && (sponsor.logoUrl == null || typeof sponsor.logoUrl === 'string')
    && (typeof (sponsor as { linkUrl?: unknown }).linkUrl === 'undefined' || typeof (sponsor as { linkUrl?: unknown }).linkUrl === 'string')
    && (typeof (sponsor as { linkLabel?: unknown }).linkLabel === 'undefined' || typeof (sponsor as { linkLabel?: unknown }).linkLabel === 'string');
};

const isMoreMedia = (value: unknown): value is MoreMedia => {
  if (!isRecord(value)) return false;
  const media = value as Partial<MoreMedia>;
  return typeof media.id === 'string' && typeof media.url === 'string' && typeof media.caption === 'string';
};

const isMoreAction = (value: unknown): value is MoreAction => {
  if (!isRecord(value)) return false;
  const action = value as Partial<MoreAction>;
  return typeof action.id === 'string'
    && typeof action.label === 'string'
    && typeof action.url === 'string'
    && (action.icon == null || typeof action.icon === 'string');
};

const isMoreSection = (value: unknown): value is MoreSection => {
  if (!isRecord(value)) return false;
  const section = value as Partial<MoreSection>;
  return typeof section.key === 'string'
    && typeof section.label === 'string'
    && typeof section.icon === 'string'
    && typeof section.title === 'string'
    && typeof section.intro === 'string'
    && Array.isArray(section.paragraphs)
    && section.paragraphs.every((paragraph) => typeof paragraph === 'string')
    && (section.highlight == null || typeof section.highlight === 'string')
    && (section.sponsors == null || (Array.isArray(section.sponsors) && section.sponsors.every(isSponsor)))
    && (section.media == null || (Array.isArray(section.media) && section.media.every(isMoreMedia)))
    && (section.actions == null || (Array.isArray(section.actions) && section.actions.every(isMoreAction)));
};

const isMoreContent = (value: unknown): value is MoreContent => {
  if (!isRecord(value)) return false;
  const content = value as Partial<MoreContent>;
  return Array.isArray(content.sections) && content.sections.every(isMoreSection);
};

const mergeMoreContent = (value: unknown): MoreContent | undefined => {
  if (!isRecord(value) || !Array.isArray(value.sections)) return undefined;
  const sections = value.sections.map((section) => {
    if (!isRecord(section)) return section;
    return {
      ...section,
      icon: typeof section.icon === 'string' && section.icon.trim() ? section.icon : 'document-text-outline',
    };
  });
  const merged = { ...value, sections };
  return isMoreContent(merged) ? merged : undefined;
};

export async function loadMoreContent(): Promise<MoreContent> {
  if (config.moreContentUrl) {
    try {
      const remote = mergeMoreContent(await fetchRemoteJson(config.moreContentUrl));
      if (remote) {
        await writeCachedJson(config.moreContentCacheKey, remote);
        return remote;
      }
    } catch {
      // The cache and bundled content keep the app usable offline.
    }
  }

  const cached = await readCachedJson(config.moreContentCacheKey, isMoreContent);
  if (cached) return mergeMoreContent(cached) ?? { sections: moreSections };

  return { sections: moreSections };
}
