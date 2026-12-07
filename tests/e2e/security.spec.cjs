const { test, expect } = require('@playwright/test');

test('security headers cover documents, API and static responses', async ({ request }) => {
  for (const path of ['/en', '/ar/contact', '/api/work', '/favicon.ico']) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const headers = response.headers();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['content-security-policy']).toContain("script-src-attr 'none'");
    expect(headers['content-security-policy']).not.toContain('unsafe-eval');
  }
});

test('lead API rejects CSRF, oversized bodies and structured field values', async ({ request, baseURL }) => {
  for (const headers of [
    { Origin: 'https://evil.invalid' }, { Origin: 'null' },
    { Origin: baseURL, 'Sec-Fetch-Site': 'cross-site' },
  ]) {
    const response = await request.post('/api/lead', { data: { website: 'bot' }, headers });
    expect(response.status()).toBe(403);
  }
  expect((await request.post('/api/lead', { data: '{}', headers: { 'Content-Type': 'text/plain' } })).status()).toBe(415);
  expect((await request.post('/api/lead', { data: { plan: 'a'.repeat(40000) } })).status()).toBe(413);
  expect((await request.post('/api/lead', { data: { name: {}, website: 'bot' } })).status()).toBe(400);
  // Honeypot verifies the accepted same-origin path without sending any email.
  const good = await request.post('/api/lead', { data: { website: 'bot' }, headers: { Origin: baseURL } });
  expect(good.status()).toBe(200);
  expect(good.headers()['cache-control']).toBe('no-store');
});

test('article policy uses a fresh nonce and actually blocks injected JavaScript', async ({ page, request }) => {
  await page.goto('/en/playbook');
  const href = await page.locator('main a[href*="/playbook/"]').first().getAttribute('href');
  expect(href).toBeTruthy();
  await page.addInitScript(() => {
    window.__securityViolations = [];
    document.addEventListener('securitypolicyviolation', e => window.__securityViolations.push(e.effectiveDirective));
  });
  // Insert into the HTTP HTML before parsing. DevTools evaluate() is trusted
  // execution and can create trusted dynamic scripts under strict-dynamic.
  await page.route('**/en/playbook/*', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const body = (await response.text()).replace('<body>', '<body><script>window.__injectedScriptRan = true</script>');
    await route.fulfill({ response, body });
  });
  const [response] = await Promise.all([
    page.waitForResponse(r => r.request().isNavigationRequest() && new URL(r.url()).pathname === href),
    page.locator('main a[href*="/playbook/"]').first().click(),
  ]);
  const policy = response.headers()['content-security-policy'];
  const scriptPolicy = policy.split(';').find(value => value.trim().startsWith('script-src '));
  expect(scriptPolicy).toContain("'nonce-");
  expect(scriptPolicy).not.toContain('unsafe-inline');
  const second = await request.get(href, { headers: { 'x-nonce': 'attacker-value', 'Content-Security-Policy': "script-src 'unsafe-inline'" } });
  expect(second.headers()['content-security-policy']).not.toBe(policy);
  expect(second.headers()['content-security-policy']).not.toContain('attacker-value');
  expect(second.headers()['cache-control']).toContain('no-store');
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.locator('.art-body')).toBeVisible();
  await page.evaluate(() => {
    const image = document.createElement('img');
    image.setAttribute('onerror', 'window.__injectedHandlerRan = true');
    document.body.append(image);
    image.dispatchEvent(new Event('error'));
  });
  await expect.poll(() => page.evaluate(() => window.__securityViolations.length)).toBeGreaterThanOrEqual(1);
  expect(await page.evaluate(() => ({ script: Boolean(window.__injectedScriptRan), handler: Boolean(window.__injectedHandlerRan) }))).toEqual({ script: false, handler: false });
  // App hydration/navigation still works under the strict policy.
  await page.locator('.nav a[href="/en/contact"]').click();
  await expect(page).toHaveURL(/\/en\/contact$/);
  await expect(page.locator('.ct-send')).toBeVisible();
});

test('works dashboard requires a same-site signed-in session', async ({ request, baseURL }) => {
  // The dashboard is not locale-redirected, and pages bounce to the login screen.
  const page = await request.get('/admin', { maxRedirects: 0 });
  expect(page.status()).toBe(307);
  expect(page.headers().location).toContain('/admin/login');
  expect((await request.get('/admin/login')).status()).toBe(200);

  for (const [method, path] of [
    ['get', '/api/admin/projects'], ['post', '/api/admin/projects'], ['patch', '/api/admin/projects/1'],
    ['delete', '/api/admin/projects/1'], ['delete', '/api/admin/media/1'], ['post', '/api/admin/upload'],
  ]) {
    const response = await request[method](path, { headers: { Origin: baseURL }, data: {} });
    expect(response.status(), `${method} ${path}`).toBe(401);
    expect(response.headers()['cache-control']).toBe('no-store');
  }
  // Cross-site requests are refused before credentials are even checked.
  const cross = await request.post('/api/admin/login', { data: { user: 'x', password: 'y' }, headers: { Origin: 'https://evil.invalid' } });
  expect(cross.status()).toBe(403);
  const forged = await request.get('/api/admin/projects', { headers: { Cookie: 'mk_admin=eyJ1IjoiYWRtaW4iLCJleHAiOjk5OTk5OTk5OTk5OTl9.forged' } });
  expect(forged.status()).toBe(401);
});

test('media route serves only files inside the media folder, with ranges', async ({ request }) => {
  for (const path of ['/media/..%2f..%2fetc/passwd', '/media/%2e%2e/%2e%2e/etc/passwd', '/media/work/nope.webp']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const { projects } = await (await request.get('/api/work')).json();
  const src = projects.find((p) => p.cover?.src)?.cover.src;
  test.skip(!src?.startsWith('/media/'), 'media is served from another origin');
  const full = await request.get(src);
  expect(full.status()).toBe(200);
  expect(full.headers()['cache-control']).toContain('immutable');
  const part = await request.get(src, { headers: { Range: 'bytes=0-99' } });
  expect(part.status()).toBe(206);
  expect(part.headers()['content-range']).toMatch(/^bytes 0-99\/\d+$/);
  expect((await part.body()).length).toBe(100);
});
