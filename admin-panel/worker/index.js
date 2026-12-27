const ALLOWED_FILES = new Set(['app-content.json', 'club-content.json', 'more-content.json', 'news-content.json']);
const GITHUB_API = 'https://api.github.com';
const SESSION_MAX_AGE = 60 * 60 * 8;

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname === '/auth/login') return startLogin(env);
      if (url.pathname === '/auth/callback') return finishLogin(request, env);
      if (url.pathname === '/auth/logout') return logout();
      if (url.pathname === '/api/me') return me(request, env);
      if (url.pathname.startsWith('/api/content/')) return content(request, env, url);
      return fetchAsset(request, env);
    } catch {
      return json({ error: 'Error interno del panel' }, 500);
    }
  },
};

async function fetchAsset(request, env) {
  if (!['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);
  const assetUrl = new URL(request.url);
  assetUrl.searchParams.set('_panel_cache_bust', randomToken());
  const response = await env.ASSETS.fetch(new Request(assetUrl, request));
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function startLogin(env) {
  if (!env.GITHUB_CLIENT_ID || !env.OAUTH_REDIRECT_URI || !env.SESSION_SECRET) {
    return json({ error: 'El panel aún no está configurado.' }, 500);
  }
  const state = randomToken();
  const signedState = await sign(`${state}.${Date.now()}`, env.SESSION_SECRET);
  const callback = new URL('https://github.com/login/oauth/authorize');
  callback.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  callback.searchParams.set('redirect_uri', env.OAUTH_REDIRECT_URI);
  callback.searchParams.set('scope', 'read:user');
  callback.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: callback.toString(),
      'Set-Cookie': cookie('oauth_state', signedState, 600),
    },
  });
}

async function finishLogin(request, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.OAUTH_REDIRECT_URI || !env.SESSION_SECRET) {
    return json({ error: 'El panel aún no está configurado.' }, 500);
  }
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const signedState = getCookie(request, 'oauth_state');
  const statePayload = signedState ? await verify(signedState, env.SESSION_SECRET) : null;
  if (!code || !state || !statePayload || statePayload.split('.')[0] !== state) return json({ error: 'Autenticación no válida.' }, 400);

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: env.OAUTH_REDIRECT_URI }),
  });
  const tokenPayload = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenPayload.access_token) {
    console.log(JSON.stringify({
      event: 'github_token_exchange_failed',
      status: tokenResponse.status,
      error: tokenPayload.error || null,
      errorDescription: tokenPayload.error_description || null,
    }));
    return json({ error: 'No se pudo completar el acceso con GitHub.' }, 401);
  }

  const userResponse = await fetch('https://api.github.com/user', { headers: githubHeaders(tokenPayload.access_token) });
  const user = await userResponse.json();
  if (!userResponse.ok || !isAllowedAdmin(user.login, env.ADMIN_GITHUB_USERS)) return json({ error: 'Esta cuenta no está autorizada para administrar la app.' }, 403);

  const session = await sign(`${user.login}|${Date.now() + SESSION_MAX_AGE * 1000}`, env.SESSION_SECRET);
  const redirect = new URL('/', request.url);
  const headers = new Headers({ Location: redirect.toString() });
  headers.append('Set-Cookie', cookie('session', session, SESSION_MAX_AGE));
  headers.append('Set-Cookie', cookie('oauth_state', '', 0));
  return new Response(null, { status: 302, headers });
}

async function logout() {
  return new Response(null, { status: 204, headers: { 'Set-Cookie': cookie('session', '', 0) } });
}

async function me(request, env) {
  const user = await authenticatedUser(request, env);
  return user ? json({ user }) : json({ error: 'No autenticado' }, 401);
}

async function content(request, env, url) {
  const user = await authenticatedUser(request, env);
  if (!user) return json({ error: 'No autenticado' }, 401);
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO_OWNER || !env.GITHUB_REPO_NAME) return json({ error: 'El almacenamiento del panel aún no está configurado.' }, 500);
  const file = decodeURIComponent(url.pathname.slice('/api/content/'.length));
  if (!ALLOWED_FILES.has(file)) return json({ error: 'Archivo no permitido' }, 404);
  if (request.method === 'GET') return getFile(env, file);
  if (request.method === 'PUT') return putFile(request, env, file, user);
  return json({ error: 'Método no permitido' }, 405);
}

async function getFile(env, file) {
  const response = await fetch(githubContentsUrl(env, file), { headers: githubHeaders(env.GITHUB_TOKEN) });
  const payload = await response.json();
  if (!response.ok) return json({ error: payload.message || 'No se pudo leer el archivo' }, response.status);
  const text = decodeBase64(payload.content);
  try {
    return json({ file, sha: payload.sha, data: JSON.parse(text) });
  } catch {
    return json({ error: 'El archivo remoto no contiene JSON válido' }, 502);
  }
}

async function putFile(request, env, file, user) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Solicitud JSON no válida' }, 400); }
  if (typeof body.content !== 'string' || typeof body.sha !== 'string') return json({ error: 'Faltan content o sha' }, 400);
  try {
    const parsed = JSON.parse(body.content);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('El contenido debe ser un objeto JSON');
    const validationError = validateContent(file, parsed);
    if (validationError) return json({ error: validationError }, 400);
  } catch (error) {
    return json({ error: error.message || 'JSON no válido' }, 400);
  }
  const response = await fetch(githubContentsUrl(env, file), {
    method: 'PUT',
    headers: { ...githubHeaders(env.GITHUB_TOKEN), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: String(body.message || `Actualización de ${file}`).slice(0, 120),
      content: encodeBase64(body.content),
      sha: body.sha,
      branch: 'main',
    }),
  });
  const payload = await response.json();
  if (!response.ok) return json({ error: payload.message || 'No se pudo publicar el archivo' }, response.status);
  return json({ sha: payload.content?.sha, updatedBy: user.login });
}

async function authenticatedUser(request, env) {
  const value = getCookie(request, 'session');
  if (!value || !env.SESSION_SECRET) return null;
  const payload = await verify(value, env.SESSION_SECRET);
  if (!payload) return null;
  const [login, expiry] = payload.split('|');
  if (!login || !expiry || Number(expiry) < Date.now() || !isAllowedAdmin(login, env.ADMIN_GITHUB_USERS)) return null;
  return { login };
}

function githubContentsUrl(env, file) {
  return `${GITHUB_API}/repos/${env.GITHUB_REPO_OWNER}/${env.GITHUB_REPO_NAME}/contents/docs/${file}?ref=main`;
}

function githubHeaders(token) {
  return { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'ad-orcasitas-admin' };
}

function isAllowedAdmin(login, configured) {
  const admins = String(configured || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
  return admins.includes(String(login || '').toLowerCase());
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function cookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  const match = header.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function randomToken() {
  return b64url(crypto.getRandomValues(new Uint8Array(24)));
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return `${b64url(new TextEncoder().encode(value))}.${b64url(new Uint8Array(signature))}`;
}

async function verify(value, secret) {
  try {
    const [payload, signature] = value.split('.');
    if (!payload || !signature) return null;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, fromB64url(signature), fromB64url(payload));
    return valid ? new TextDecoder().decode(fromB64url(payload)) : null;
  } catch {
    return null;
  }
}

function bytesToBinary(bytes) {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return binary;
}

function b64url(bytes) { return btoa(bytesToBinary(bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function fromB64url(value) { const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4); const binary = atob(padded); return Uint8Array.from(binary, (char) => char.charCodeAt(0)); }
function encodeBase64(value) { return btoa(bytesToBinary(new TextEncoder().encode(value))); }
function decodeBase64(value) { const binary = atob(value.replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))); }

function isRecord(value) { return Boolean(value) && typeof value === 'object' && !Array.isArray(value); }
function hasStrings(value, keys) { return isRecord(value) && keys.every((key) => typeof value[key] === 'string'); }
function hasFilledStrings(value, keys) { return hasStrings(value, keys) && keys.every((key) => value[key].trim().length > 0); }
function isStringArray(value) { return Array.isArray(value) && value.every((item) => typeof item === 'string'); }
function isDateOnly(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime()); }

function validateContent(file, value) {
  if (file === 'app-content.json') {
    const competition = value.competition;
    const contact = value.contact;
    if (!hasStrings(value.brand, ['title', 'shortName', 'logoUrl'])) return 'brand incompleto';
    if (!hasStrings(value.navigation, ['competition', 'club', 'contact', 'more'])) return 'navigation incompleto';
    if (!hasStrings(competition, ['eyebrow', 'nextMatch', 'versus', 'noUpcoming', 'loading', 'teamFallback', 'selectTeam', 'pickerTitle', 'resultSummary', 'previous', 'next', 'noRound', 'noResults', 'noCalendar', 'noTeams', 'localLabel', 'awayLabel', 'round', 'played', 'upcomingLabel', 'refreshError', 'cacheNotice'])) return 'competition incompleto';
    if (!hasStrings(competition?.menu, ['upcoming', 'standings', 'results', 'calendar', 'teams']) || !isStringArray(competition?.tableHeaders) || competition.tableHeaders.length < 9) return 'competition.menu o tableHeaders incompleto';
    if (!hasStrings(value.club, ['eyebrow', 'kicker', 'foundedYear', 'historyTitle', 'historyCardTitle', 'communityTitle', 'recognitionLabel', 'recognitionText']) || !isStringArray(value.club.communityParagraphs)) return 'club incompleto';
    if (!hasStrings(contact, ['eyebrow', 'title', 'copy', 'phone', 'email', 'address', 'website', 'socialTitle', 'socialInstagram', 'socialFacebook', 'socialYoutube', 'websiteValue', 'unavailable', 'openErrorTitle', 'openErrorCopy'])) return 'contact incompleto';
    if (!hasStrings(value.history, ['eyebrow', 'title', 'foundedYear', 'featureMark', 'featureTitle', 'featureCopy', 'nextTitle', 'nextCopy'])) return 'history incompleto';
    if (!hasStrings(value.more, ['eyebrow', 'indexTitle', 'indexIntro', 'notFound', 'back', 'defaultLinkLabel'])) return 'more incompleto';
    return null;
  }
  if (file === 'club-content.json') {
    if (!hasStrings(value, ['clubName', 'shortName', 'motto', 'description', 'historySummary', 'address', 'phone', 'email', 'mapQuery', 'website'])) return 'club-content incompleto';
    if (!hasStrings(value.social, ['instagram', 'facebook', 'youtube'])) return 'club-content.social incompleto';
    return null;
  }
  if (file === 'more-content.json') {
    if (!Array.isArray(value.sections)) return 'more-content.sections debe ser un array';
    for (const [index, section] of value.sections.entries()) {
      if (!hasStrings(section, ['key', 'label', 'icon', 'title', 'intro']) || !isStringArray(section.paragraphs)) return `sections[${index}] incompleta`;
      if (section.sponsors !== undefined && (!Array.isArray(section.sponsors) || section.sponsors.some((sponsor) => !hasStrings(sponsor, ['id', 'name', 'description']) || !isStringArray(sponsor.benefits)))) return `sections[${index}].sponsors inválido`;
      if (section.media !== undefined && (!Array.isArray(section.media) || section.media.some((media) => !hasStrings(media, ['id', 'url', 'caption'])))) return `sections[${index}].media inválido`;
      if (section.actions !== undefined && (!Array.isArray(section.actions) || section.actions.some((action) => !hasStrings(action, ['id', 'label', 'url'])))) return `sections[${index}].actions inválido`;
    }
    return null;
  }
  if (file === 'news-content.json') {
    if (!hasFilledStrings(value, ['title', 'intro', 'emptyText']) || !Array.isArray(value.items)) return 'news-content incompleto';
    const ids = new Set();
    for (const [index, item] of value.items.entries()) {
      if (!hasFilledStrings(item, ['id', 'title', 'summary', 'publishedAt']) || !isDateOnly(item.publishedAt) || !isStringArray(item.body) || item.body.length === 0 || item.body.some((paragraph) => paragraph.trim().length === 0)) return `news.items[${index}] incompleto`;
      if (ids.has(item.id)) return `news.items[${index}].id duplicado`;
      ids.add(item.id);
      for (const key of ['imageUrl', 'linkUrl', 'linkLabel']) {
        if (item[key] !== undefined && typeof item[key] !== 'string') return `news.items[${index}].${key} inválido`;
      }
    }
    return null;
  }
  return 'Archivo no permitido';
}
