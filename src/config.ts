export const config = {
  logoUrl:
    'https://www.adorcasitas.es/wp-content/uploads/go-x/u/b43e5aed-5d2a-4c08-99ae-ac106eb688bd/image.png',
  competitionUrl:
    process.env.EXPO_PUBLIC_COMPETITION_URL ??
    'https://competicion-ad-orcasitas.pages.dev/data.json',
  appContentUrl:
    process.env.EXPO_PUBLIC_APP_CONTENT_URL ??
    'https://victorlopez98123124.github.io/ad-orcasitas-app/app-content.json',
  clubContentUrl:
    process.env.EXPO_PUBLIC_CLUB_CONTENT_URL ??
    'https://victorlopez98123124.github.io/ad-orcasitas-app/club-content.json',
  moreContentUrl:
    process.env.EXPO_PUBLIC_MORE_CONTENT_URL ??
    'https://victorlopez98123124.github.io/ad-orcasitas-app/more-content.json',
  newsContentUrl:
    process.env.EXPO_PUBLIC_NEWS_CONTENT_URL ??
    'https://victorlopez98123124.github.io/ad-orcasitas-app/news-content.json',
  remoteTimeoutMs: 8000,
  appContentCacheKey: '@ad-orcasitas/app-content-v1',
  competitionCacheKey: '@ad-orcasitas/competition-data-v1',
  clubContentCacheKey: '@ad-orcasitas/club-content-v1',
  moreContentCacheKey: '@ad-orcasitas/more-content-v2',
  newsContentCacheKey: '@ad-orcasitas/news-content-v1',
};
