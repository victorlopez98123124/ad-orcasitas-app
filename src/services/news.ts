import { config } from '@/config';
import { defaultNewsContent } from '@/data/news';
import { fetchRemoteJson, isRecord, readCachedJson, writeCachedJson } from '@/services/remote';
import type { NewsContent, NewsItem } from '@/types/news';

const dateFormatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' });
const isFilled = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const isDateOnly = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime());

const isNewsItem = (value: unknown): value is NewsItem => {
  if (!isRecord(value)) return false;
  const item = value as Partial<NewsItem>;
  return isFilled(item.id)
    && isFilled(item.title)
    && isFilled(item.summary)
    && isFilled(item.publishedAt)
    && isDateOnly(item.publishedAt)
    && Array.isArray(item.body)
    && item.body.length > 0
    && item.body.every((paragraph) => typeof paragraph === 'string')
    && (item.imageUrl == null || typeof item.imageUrl === 'string')
    && (item.linkUrl == null || typeof item.linkUrl === 'string')
    && (item.linkLabel == null || typeof item.linkLabel === 'string');
};

const isNewsContent = (value: unknown): value is NewsContent => {
  if (!isRecord(value)) return false;
  const content = value as Partial<NewsContent>;
  return typeof content.title === 'string'
    && typeof content.intro === 'string'
    && typeof content.emptyText === 'string'
    && Array.isArray(content.items)
    && content.items.every(isNewsItem);
};

const mergeNewsContent = (value: unknown): NewsContent | undefined => {
  if (!isRecord(value)) return undefined;
  const content = {
    ...defaultNewsContent,
    ...value,
    items: Array.isArray(value.items) ? value.items : defaultNewsContent.items,
  };
  return isNewsContent(content) ? content : undefined;
};

export function formatNewsDate(value: string) {
  const parsed = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(parsed.getTime()) ? value : dateFormatter.format(parsed);
}

export async function loadNewsContent(): Promise<NewsContent> {
  if (config.newsContentUrl) {
    try {
      const remote = mergeNewsContent(await fetchRemoteJson(config.newsContentUrl));
      if (remote) {
        await writeCachedJson(config.newsContentCacheKey, remote);
        return remote;
      }
    } catch {
      // The cache and bundled defaults keep the news screen usable offline.
    }
  }

  const cached = await readCachedJson(config.newsContentCacheKey, isNewsContent);
  return cached ? mergeNewsContent(cached) ?? defaultNewsContent : defaultNewsContent;
}
