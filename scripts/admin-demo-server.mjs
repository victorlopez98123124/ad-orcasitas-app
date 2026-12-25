import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adminRoot = join(root, 'admin-panel', 'admin');
const allowedFiles = new Set(['app-content.json', 'club-content.json', 'more-content.json', 'news-content.json']);
const documents = new Map([...allowedFiles].map((file) => [file, { data: JSON.parse(readFileSync(join(root, 'docs', file), 'utf8')), sha: 'demo-initial' }]));
const mimeTypes = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8' };

const json = (response, data, status = 200) => {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
};

const sendFile = (response, file) => {
  try {
    response.writeHead(200, { 'Content-Type': mimeTypes[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(readFileSync(file));
  } catch {
    response.writeHead(404);
    response.end('No encontrado');
  }
};

const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/api/me') return json(response, { user: { login: 'demo' } });
  if (url.pathname === '/auth/logout') {
    response.writeHead(204);
    return response.end();
  }
  if (url.pathname.startsWith('/api/content/')) {
    const file = decodeURIComponent(url.pathname.slice('/api/content/'.length));
    const documentState = documents.get(file);
    if (!documentState) return json(response, { error: 'Archivo no permitido' }, 404);
    if (request.method === 'GET') return json(response, { file, sha: documentState.sha, data: documentState.data });
    if (request.method === 'PUT') {
      let body = '';
      request.on('data', (chunk) => { body += chunk; });
      request.on('end', () => {
        try {
          const payload = JSON.parse(body);
          if (payload.sha !== documentState.sha) return json(response, { error: 'SHA de prueba desactualizado' }, 409);
          documentState.data = JSON.parse(payload.content);
          documentState.sha = `demo-${Date.now()}`;
          return json(response, { sha: documentState.sha, updatedBy: 'demo' });
        } catch {
          return json(response, { error: 'Contenido de prueba no válido' }, 400);
        }
      });
      return undefined;
    }
    return json(response, { error: 'Método no permitido' }, 405);
  }

  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = requested.replace(/^\/+/, '');
  if (safePath.includes('..') || !['index.html', 'app.js', 'content-model.mjs', 'styles.css'].includes(safePath)) {
    response.writeHead(404);
    return response.end('No encontrado');
  }
  return sendFile(response, join(adminRoot, safePath));
});

const port = Number(process.env.ADMIN_DEMO_PORT || 3000);
server.listen(port, '0.0.0.0', () => console.log(`Panel demo: http://localhost:${port} (sin guardado en GitHub)`));
