export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  body: readonly string[];
  publishedAt: string;
  imageUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
};

export type NewsContent = {
  title: string;
  intro: string;
  emptyText: string;
  items: readonly NewsItem[];
};
