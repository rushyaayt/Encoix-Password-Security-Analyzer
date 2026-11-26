import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const FRONTEND_FILE = resolve(ROOT, 'encoix.html');
const HTML = await readFile(FRONTEND_FILE, 'utf8');

function inlineHashes(html, tagName) {
  const pattern = new RegExp(`<${tagName}\\b([^>]*)>([\\s\\S]*?)<\\/${tagName}\\s*>`, 'gi');
  const hashes = [];

  for (const match of html.matchAll(pattern)) {
    if (/\bsrc\s*=/i.test(match[1])) continue;
    const digest = createHash('sha256').update(match[2], 'utf8').digest('base64');
    hashes.push(`'sha256-${digest}'`);
  }

  if (hashes.length === 0) {
    throw new Error(`The frontend must contain at least one inline ${tagName} block.`);
  }

  return hashes.join(' ');
}

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': [
    "default-src 'none'",
    `script-src ${inlineHashes(HTML, 'script')}`,
    `style-src ${inlineHashes(HTML, 'style')}`,
    'img-src data:',
    "connect-src 'none'",
    "font-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; '),
  'Content-Type': 'text/html; charset=utf-8',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=(), clipboard-read=(), clipboard-write=(self)',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function send(res, method, status, contentType, body, extraHeaders = {}) {
  const payload = Buffer.from(body);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
    'Content-Length': payload.length,
    ...extraHeaders,
  });
  res.end(method === 'HEAD' ? undefined : payload);
}

export function createAppServer() {
  const server = createHttpServer((req, res) => {
    const method = req.method ?? 'GET';

    if (method !== 'GET' && method !== 'HEAD') {
      req.resume();
      res.shouldKeepAlive = false;
      send(res, method, 405, 'text/plain; charset=utf-8', 'Method not allowed\n', {
        Allow: 'GET, HEAD',
        Connection: 'close',
      });
      return;
    }

    let pathname;
    try {
      pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    } catch {
      send(res, method, 400, 'text/plain; charset=utf-8', 'Bad request\n');
      return;
    }

    if (pathname === '/healthz') {
      send(res, method, 200, 'application/json; charset=utf-8', '{"status":"ok"}\n');
      return;
    }

    if (pathname === '/' || pathname === '/encoix.html') {
      send(res, method, 200, 'text/html; charset=utf-8', HTML);
      return;
    }

    send(res, method, 404, 'text/plain; charset=utf-8', 'Not found\n');
  });

  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 50;

  return server;
}

function start() {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '127.0.0.1';

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const server = createAppServer();
  server.listen(port, host, () => {
    const address = server.address();
    console.log(`Encoix is listening at http://${host}:${address.port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close((error) => {
        if (error) {
          console.error('Unable to close the Encoix server cleanly.', error);
          process.exitCode = 1;
        }
      });
    });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start();
}
