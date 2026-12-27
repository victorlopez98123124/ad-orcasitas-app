import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

function readJson(relativePath) {
  const file = join(root, relativePath);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    errors.push(`${relativePath}: JSON no válido (${error.message})`);
    return null;
  }
}

function object(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    errors.push(`${path}: debe ser un objeto`);
    return {};
  }
  return value;
}

function string(value, path) {
  if (typeof value !== 'string' || value.trim() === '') errors.push(`${path}: debe ser un texto no vacío`);
}

function array(value, path) {
  if (!Array.isArray(value)) {
    errors.push(`${path}: debe ser un array`);
    return [];
  }
  return value;
}

function url(value, path) {
  string(value, path);
  if (typeof value === 'string' && value.trim() !== '') {
    try {
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol)) errors.push(`${path}: debe usar http o https`);
    } catch {
      errors.push(`${path}: URL no válida`);
    }
  }
}

function requireStrings(value, path, keys) {
  const item = object(value, path);
  for (const key of keys) string(item[key], `${path}.${key}`);
  return item;
}

const app = readJson('docs/app-content.json');
const appData = object(app, 'app-content.json');
requireStrings(appData.brand, 'brand', ['title', 'shortName', 'logoUrl']);
url(appData.brand?.logoUrl, 'brand.logoUrl');
requireStrings(appData.navigation, 'navigation', ['competition', 'club', 'contact', 'more']);
const competition = requireStrings(appData.competition, 'competition', [
  'eyebrow', 'nextMatch', 'versus', 'noUpcoming', 'loading', 'teamFallback', 'selectTeam',
  'pickerTitle', 'resultSummary', 'previous', 'next', 'noRound', 'noResults', 'noCalendar',
  'noTeams', 'localLabel', 'awayLabel', 'round', 'played', 'upcomingLabel', 'refreshError', 'cacheNotice',
]);
requireStrings(competition.menu, 'competition.menu', ['upcoming', 'standings', 'results', 'calendar', 'teams']);
const headers = array(competition.tableHeaders, 'competition.tableHeaders');
headers.forEach((value, index) => string(value, `competition.tableHeaders[${index}]`));
const club = requireStrings(appData.club, 'club', [
  'eyebrow', 'kicker', 'foundedYear', 'historyTitle', 'historyCardTitle', 'communityTitle',
  'recognitionLabel', 'recognitionText',
]);
array(club.communityParagraphs, 'club.communityParagraphs').forEach((value, index) => string(value, `club.communityParagraphs[${index}]`));
requireStrings(appData.contact, 'contact', [
  'eyebrow', 'title', 'copy', 'phone', 'email', 'address', 'website', 'socialTitle',
  'socialInstagram', 'socialFacebook', 'socialYoutube', 'websiteValue', 'unavailable', 'openErrorTitle', 'openErrorCopy',
]);
requireStrings(appData.history, 'history', [
  'eyebrow', 'title', 'foundedYear', 'featureMark', 'featureTitle', 'featureCopy', 'nextTitle', 'nextCopy',
]);
requireStrings(appData.more, 'more', ['eyebrow', 'indexTitle', 'indexIntro', 'notFound', 'back', 'defaultLinkLabel']);

const clubContent = readJson('docs/club-content.json');
const clubData = requireStrings(clubContent, 'club-content.json', [
  'clubName', 'shortName', 'motto', 'description', 'historySummary', 'address', 'email', 'mapQuery', 'website',
]);
if (typeof clubData.phone !== 'string') errors.push('club-content.phone: debe ser un texto, aunque pueda estar vacío');
url(clubData.website, 'club-content.website');
const social = requireStrings(clubData.social, 'club-content.social', ['instagram', 'facebook', 'youtube']);
for (const key of ['instagram', 'facebook', 'youtube']) url(social[key], `club-content.social.${key}`);

const more = readJson('docs/more-content.json');
const sections = array(object(more, 'more-content.json').sections, 'more-content.sections');
const sectionKeys = new Set();
for (const [sectionIndex, rawSection] of sections.entries()) {
  const path = `more-content.sections[${sectionIndex}]`;
  const section = requireStrings(rawSection, path, ['key', 'label', 'icon', 'title', 'intro']);
  if (sectionKeys.has(section.key)) errors.push(`${path}.key: valor duplicado (${section.key})`);
  sectionKeys.add(section.key);
  array(section.paragraphs, `${path}.paragraphs`).forEach((value, index) => string(value, `${path}.paragraphs[${index}]`));

  if (section.sponsors !== undefined) {
    for (const [sponsorIndex, rawSponsor] of array(section.sponsors, `${path}.sponsors`).entries()) {
      const sponsorPath = `${path}.sponsors[${sponsorIndex}]`;
      const sponsor = requireStrings(rawSponsor, sponsorPath, ['id', 'name', 'description']);
      if (sponsor.logoUrl !== undefined) url(sponsor.logoUrl, `${sponsorPath}.logoUrl`);
      if (sponsor.linkUrl !== undefined) url(sponsor.linkUrl, `${sponsorPath}.linkUrl`);
      array(sponsor.benefits, `${sponsorPath}.benefits`).forEach((value, index) => string(value, `${sponsorPath}.benefits[${index}]`));
    }
  }
  if (section.media !== undefined) {
    for (const [mediaIndex, rawMedia] of array(section.media, `${path}.media`).entries()) {
      const mediaPath = `${path}.media[${mediaIndex}]`;
      const media = requireStrings(rawMedia, mediaPath, ['id', 'url', 'caption']);
      url(media.url, `${mediaPath}.url`);
    }
  }
  if (section.actions !== undefined) {
    for (const [actionIndex, rawAction] of array(section.actions, `${path}.actions`).entries()) {
      const actionPath = `${path}.actions[${actionIndex}]`;
      const action = requireStrings(rawAction, actionPath, ['id', 'label', 'url']);
      url(action.url, `${actionPath}.url`);
    }
  }
}

const news = readJson('docs/news-content.json');
const newsData = requireStrings(news, 'news-content.json', ['title', 'intro', 'emptyText']);
const newsItems = array(newsData.items, 'news-content.items');
const newsIds = new Set();
for (const [newsIndex, rawItem] of newsItems.entries()) {
  const path = `news-content.items[${newsIndex}]`;
  const item = requireStrings(rawItem, path, ['id', 'title', 'summary', 'publishedAt']);
  if (newsIds.has(item.id)) errors.push(`${path}.id: valor duplicado (${item.id})`);
  newsIds.add(item.id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.publishedAt) || Number.isNaN(new Date(`${item.publishedAt}T12:00:00Z`).getTime())) errors.push(`${path}.publishedAt: debe usar AAAA-MM-DD`);
  const body = array(item.body, `${path}.body`);
  if (body.length === 0) errors.push(`${path}.body: debe contener al menos un párrafo`);
  body.forEach((value, index) => string(value, `${path}.body[${index}]`));
  if (item.imageUrl) url(item.imageUrl, `${path}.imageUrl`);
  if (item.linkUrl) url(item.linkUrl, `${path}.linkUrl`);
  if (item.linkLabel !== undefined && typeof item.linkLabel !== 'string') errors.push(`${path}.linkLabel: debe ser un texto`);
}

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Content validated: ${sections.length} Más sections, ${sections.reduce((count, section) => count + (section.sponsors?.length ?? 0), 0)} sponsors, ${newsItems.length} news.`);
