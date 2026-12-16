import AsyncStorage from '@react-native-async-storage/async-storage';

import { config } from '@/config';
import { moreSections, type MoreAction, type MoreContent, type MoreMedia, type MoreSection } from '@/data/more';

const isSponsor = (value: unknown) => {
  if (!value || typeof value !== 'object') return false;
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
  if (!value || typeof value !== 'object') return false;
  const media = value as Partial<MoreMedia>;
  return typeof media.id === 'string' && typeof media.url === 'string' && typeof media.caption === 'string';
};

const isMoreAction = (value: unknown): value is MoreAction => {
  if (!value || typeof value !== 'object') return false;
  const action = value as Partial<MoreAction>;
  return typeof action.id === 'string'
    && typeof action.label === 'string'
    && typeof action.url === 'string'
    && (action.icon == null || typeof action.icon === 'string');
};

const isMoreSection = (value: unknown): value is MoreSection => {
  if (!value || typeof value !== 'object') return false;
  const section = value as Partial<MoreSection>;
  return typeof section.key === 'string'
    && typeof section.label === 'string'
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
  if (!value || typeof value !== 'object') return false;
  const content = value as Partial<MoreContent>;
  return Array.isArray(content.sections) && content.sections.every(isMoreSection);
};

export async function loadMoreContent(): Promise<MoreContent> {
  if (config.moreContentUrl) {
    try {
      const response = await fetch(config.moreContentUrl, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const remote: unknown = await response.json();
      if (isMoreContent(remote)) {
        await AsyncStorage.setItem(config.moreContentCacheKey, JSON.stringify(remote));
        return remote;
      }
    } catch {
      // The cache and bundled content keep the app usable offline.
    }
  }

  const cached = await AsyncStorage.getItem(config.moreContentCacheKey);
  if (cached) {
    try {
      const parsed: unknown = JSON.parse(cached);
      if (isMoreContent(parsed)) return parsed;
    } catch {
      // Ignore malformed cached content and use the bundled fallback.
    }
  }

  return { sections: moreSections };
}
