const { execFile } = require('node:child_process');
const { readFile } = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const searchTutors = require('./preview-tutors.cjs');

const site = path.join(__dirname, 'site');
const fallback = path.join(__dirname, 'fallback');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

async function sendFile(request, response, filename) {
  let content;
  try {
    content = await readFile(filename);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) return false;
    throw error;
  }
  response.writeHead(200, {
    'Content-Type': types[path.extname(filename)] || 'application/octet-stream',
    'Content-Length': content.length,
  });
  response.end(request.method === 'HEAD' ? undefined : content);
  return true;
}

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let url;
  let relative;
  try {
    url = new URL(request.url, 'http://127.0.0.1');
    relative = decodeURIComponent(url.pathname).slice(1);
    if (/[\\:\x00]/.test(relative) || relative.split('/').some(segment => segment.startsWith('.'))) {
      throw new Error('Invalid path');
    }
  } catch {
    response.writeHead(400).end();
    return;
  }

  if (relative === 'api/search' || relative === 'api/search/') {
    const body = JSON.stringify(searchTutors(url.searchParams));
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
    }).end(request.method === 'HEAD' ? undefined : body);
    return;
  }

  if (relative === 'api' || relative.startsWith('api/')) {
    response.writeHead(503, { 'Content-Type': 'application/json' }).end(JSON.stringify({
      error: 'The standalone frontend preview has no backend connection.',
    }));
    return;
  }

  try {
    const requestedFile = relative || 'index.html';
    if (await sendFile(request, response, path.join(site, requestedFile))) return;
    if (await sendFile(request, response, path.join(fallback, requestedFile))) return;
    if (!path.extname(requestedFile)) {
      if (await sendFile(request, response, path.join(fallback, `${requestedFile}.html`))) return;
      if (await sendFile(request, response, path.join(site, 'index.html'))) return;
    }
    response.writeHead(404).end();
  } catch (error) {
    console.error(error.message);
    response.writeHead(500).end();
  }
});

server.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(`TutorConnect frontend preview: ${url}`);
  console.log('Close this window to stop the preview.');
  if (process.argv.includes('--open')) {
    execFile('powershell.exe', ['-NoProfile', '-Command', `Start-Process '${url}'`], error => {
      if (error) console.error(`Open this address in your browser: ${url}`);
    });
  }
});
