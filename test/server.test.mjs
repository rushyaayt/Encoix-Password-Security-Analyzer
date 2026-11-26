import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, before, describe, it } from 'node:test';
import { createAppServer } from '../server.mjs';

const html = await readFile(new URL('../encoix.html', import.meta.url), 'utf8');
const server = createAppServer();
let origin;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

describe('Encoix static backend', () => {
  it('serves the provided UI with restrictive security headers', async () => {
    const response = await fetch(`${origin}/`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html; charset=utf-8/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('content-security-policy').includes("connect-src 'none'"), true);
    assert.match(body, /How guessable is your password\?/);
    assert.equal(body, html);
  });

  it('allows only the inline scripts and styles present in the served page', async () => {
    const response = await fetch(`${origin}/`);
    const policy = response.headers.get('content-security-policy');

    for (const [tag, directive] of [['script', 'script-src'], ['style', 'style-src']]) {
      const blocks = [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`, 'gi'))];
      assert.ok(blocks.length > 0);

      for (const [, content] of blocks) {
        const digest = createHash('sha256').update(content, 'utf8').digest('base64');
        assert.ok(policy.includes(`${directive} 'sha256-${digest}'`));
      }
    }
  });

  it('exposes a minimal health endpoint and no password-analysis API', async () => {
    const health = await fetch(`${origin}/healthz`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: 'ok' });

    const api = await fetch(`${origin}/api/analyze`, { method: 'POST', body: 'password=example' });
    assert.equal(api.status, 405);
    assert.equal(api.headers.get('allow'), 'GET, HEAD');
  });

  it('returns 404 for paths outside the small static allowlist', async () => {
    const response = await fetch(`${origin}/server.mjs`);
    assert.equal(response.status, 404);
  });

  it('supports HEAD without returning the page body', async () => {
    const response = await fetch(`${origin}/`, { method: 'HEAD' });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-length'), String(Buffer.byteLength(html)));
    assert.equal(await response.text(), '');
  });
});
