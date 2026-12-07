import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanHtml, safeImageUrl } from '../../lib/security/html.mjs';
import { boundedJson, createRateLimiter, rejectCrossSite } from '../../lib/security/requests.mjs';
import { contentSecurityPolicy } from '../../lib/security/headers.mjs';

const jsonRequest = (body, headers = {}) => new Request('https://example.com/api/lead', {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body,
});

test('rich HTML removes scripts, handlers, dangerous links, CSS and DOM clobbering', () => {
  const payload = `<script>window.bad=1</script><svg onload="window.bad=2"></svg>
    <img src="https://example.com/a.jpg" onerror="window.bad=3">
    <a href="java&#x73;cript:alert(1)" onclick="alert(1)" id="main" name="location">link</a>
    <a href="data:text/html,bad">data</a><a href="//evil.invalid">relative protocol</a>
    <form action="https://evil.invalid"><input name="cookie"></form>
    <p style="position:fixed;inset:0;background-image:url(javascript:alert(1));text-align:right;color:#123">safe</p>`;
  const clean = cleanHtml(payload);
  assert.doesNotMatch(clean, /<script|<svg|<form|<input|onerror|onload|onclick|javascript:|data:text|href="\/\/|id=|name=|position:|background-image/i);
  assert.match(clean, /text-align:right/);
  assert.match(clean, /color:#123/);
  assert.match(clean, /src="https:\/\/example.com\/a.jpg"/);
});

test('embeds allow only HTTPS provider hosts and force sandbox/permissions', () => {
  for (const src of ['https://evil.invalid', 'https://www.youtube.com.evil.invalid/embed/x', '/api/work', '//www.youtube.com/embed/x', 'javascript:alert(1)', 'data:text/html,bad']) {
    assert.doesNotMatch(cleanHtml(`<iframe src="${src}" srcdoc="bad"></iframe>`), /<iframe/);
  }
  const clean = cleanHtml('<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" srcdoc="bad" sandbox="allow-top-navigation" allow="camera; microphone"></iframe>');
  assert.match(clean, /sandbox="allow-scripts allow-same-origin allow-presentation"/);
  assert.doesNotMatch(clean, /srcdoc|allow-top-navigation|camera|microphone/);
});

test('external links always isolate the opener', () => {
  const clean = cleanHtml('<a href="https://example.com" target="_top" rel="opener">safe</a>');
  assert.match(clean, /target="_blank"/);
  assert.match(clean, /rel="noopener noreferrer"/);
  assert.doesNotMatch(clean, /target="_top"/);
});

test('API image URLs reject executable protocols, credentials and ambiguous paths', () => {
  for (const value of ['javascript:alert(1)', 'data:image/svg+xml,bad', '//evil.invalid/x', '/\\evil.invalid/x', 'https://user:pass@example.com/x', 'https://example.com/x y']) assert.equal(safeImageUrl(value), null);
  assert.equal(safeImageUrl('/images/a.jpg'), '/images/a.jpg');
  assert.equal(safeImageUrl('https://example.com/a.jpg'), 'https://example.com/a.jpg');
});

test('JSON limits apply to actual streamed UTF-8 bytes without Content-Length', async () => {
  await assert.rejects(boundedJson(jsonRequest(JSON.stringify({ plan: 'س'.repeat(100) })), 100), { status: 413 });
  await assert.rejects(boundedJson(jsonRequest('{}', { 'Content-Length': '40000' })), { status: 413 });
  assert.deepEqual(await boundedJson(jsonRequest('{"name":"اختبار"}')), { name: 'اختبار' });
});

test('JSON endpoints reject simple-form content types and malformed shapes', async () => {
  await assert.rejects(boundedJson(jsonRequest('{}', { 'Content-Type': 'text/plain' })), { status: 415 });
  for (const value of ['null', '[]', '"value"', '{']) await assert.rejects(boundedJson(jsonRequest(value)), { status: 400 });
});

test('cross-site browser requests are rejected before processing', () => {
  assert.equal(rejectCrossSite(jsonRequest('{}', { Origin: 'https://evil.invalid' })), true);
  assert.equal(rejectCrossSite(jsonRequest('{}', { Origin: 'null' })), true);
  assert.equal(rejectCrossSite(jsonRequest('{}', { Origin: 'https://example.com', 'Sec-Fetch-Site': 'cross-site' })), true);
  assert.equal(rejectCrossSite(jsonRequest('{}', { Origin: 'https://example.com' })), false);
  assert.equal(rejectCrossSite(jsonRequest('{}')), false);
  // Behind Docker the internal URL differs; the browser's Host must match its Origin.
  const internal = (headers) => new Request('http://0.0.0.0:3000/api/lead', { method: 'POST', headers, body: '{}' });
  assert.equal(rejectCrossSite(internal({ Origin: 'http://localhost:3010', Host: 'localhost:3010' })), false);
  assert.equal(rejectCrossSite(internal({ Origin: 'https://evil.invalid', Host: 'localhost:3010' })), true);
});

test('rate limits block bursts, expire, and remain bounded under unique keys', () => {
  let time = 100;
  const limit = createRateLimiter({ maxEntries: 2, now: () => time });
  assert.equal(limit('a', 2, 10000).allowed, true);
  assert.equal(limit('a', 2, 10000).allowed, true);
  assert.deepEqual(limit('a', 2, 10000), { allowed: false, retryAfter: 10 });
  assert.equal(limit('b', 2, 10000).allowed, true);
  assert.equal(limit('c', 2, 10000).allowed, false);
  time += 10001;
  assert.equal(limit('c', 2, 10000).allowed, true);
});

test('strict article CSP forbids arbitrary inline scripts, handlers, eval and framing', () => {
  const csp = contentSecurityPolicy({ nonce: 'test-nonce', development: false });
  const scripts = csp.split(';').find(part => part.trim().startsWith('script-src '));
  assert.match(scripts, /'nonce-test-nonce'/);
  assert.match(scripts, /'sha256-/);
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval/);
  assert.match(csp, /script-src-attr 'none'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
});
