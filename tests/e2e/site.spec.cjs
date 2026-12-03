const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const routes = ['', '/work', '/services', '/services/found', '/approach', '/contact', '/privacy', '/playbook', '/work/dr-alsaigh', '/work/qawam'];
const widths = [320, 375, 390, 768, 860, 1024, 1440];

async function loaded(page, path) {
  const response = await page.goto(path);
  expect(response.status(), path).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1')).toBeVisible();
  // Reduced-motion CSS can hide the overlay before React hydrates this
  // non-interactive component. Test visibility rather than DOM removal.
  await expect(page.locator('.intro')).toBeHidden();
}

async function noOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

for (const lang of ['en', 'ar']) {
  for (const width of widths) {
    test(`${lang}: responsive ${width}px`, async ({ context }) => {
      for (const path of routes) {
        // A separate document keeps errors from canceled prefetches on unload
        // from being attributed to the next page (notably in WebKit).
        const page = await context.newPage();
        await page.setViewportSize({ width, height: 900 });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await loaded(page, `/${lang}${path}`);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        await noOverflow(page);
        await expect(page.locator('.menu-btn')).toBeVisible({ visible: width <= 860 });
        // Scroll every section into view to exercise lazy media and reveal code.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 800) {
            window.scrollTo(0, y);
            await new Promise(resolve => setTimeout(resolve, 25));
          }
        });
        expect(await page.locator('img').evaluateAll(images => images.filter(i => i.complete && !i.naturalWidth && i.currentSrc).map(i => i.currentSrc))).toEqual([]);
        expect(errors, path).toEqual([]);
        await page.close();
      }
    });
  }

  test(`${lang}: mobile navigation, keyboard and language switch`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loaded(page, `/${lang}/contact`);
    const toggle = page.locator('.menu-btn');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await expect(page.locator('#mnav a').first()).toBeFocused();
    await page.locator('#mnav a').last().focus();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.locator('#mnav .lang-sw').click();
    const other = lang === 'en' ? 'ar' : 'en';
    await expect(page).toHaveURL(new RegExp(`/${other}/contact$`));
    await expect(page.locator('html')).toHaveAttribute('lang', other);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test(`${lang}: portfolio filter and history`, async ({ page }) => {
    await loaded(page, `/${lang}/work`);
    const cards = await page.locator('.gcard').count();
    const filters = page.locator('.filters button');
    await filters.nth(1).click();
    await expect(page).toHaveURL(/\/work\/sector\//);
    await expect(filters.nth(1)).toHaveAttribute('aria-pressed', 'true');
    expect(await page.locator('.gcard').count()).toBeLessThan(cards);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/${lang}/work$`));
    await expect(page.locator('.gcard')).toHaveCount(cards);
  });

  test(`${lang}: services game and reset`, async ({ page }) => {
    await loaded(page, `/${lang}/services`);
    await page.locator('.opplist button').first().click();
    await expect(page.locator('.pgame-out')).toBeVisible();
    await expect(page.locator('.opplist button').first()).toHaveClass(/cur/);
    await page.locator('.pgame-bar button').click();
    await expect(page.locator('.pgame-intro')).toBeVisible();
    await expect(page.locator('.board .opp.gone')).toHaveCount(0);
  });

  test(`${lang}: project tabs support keyboard`, async ({ page }) => {
    await loaded(page, `/${lang}`);
    const tabs = page.getByRole('tab');
    await tabs.first().focus();
    await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  });

  test(`${lang}: image viewer opens, advances and closes`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loaded(page, `/${lang}/work/qawam`);
    const tile = page.locator('.socgrid button, .wgal button.zoomable').first();
    await tile.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toBeVisible();
    const before = await dialog.locator('figcaption').textContent();
    await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight');
    await expect(dialog.locator('figcaption')).not.toHaveText(before);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(tile).toBeFocused();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test(`${lang}: live article and translated URL`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loaded(page, `/${lang}/playbook`);
    const card = page.locator('main a[href*="/playbook/"]').first();
    await expect(card).toBeVisible();
    await card.click();
    await expect(page).toHaveURL(/\/playbook\/.+/);
    await expect(page.locator('.art-body')).toBeVisible();
    await noOverflow(page);
    await page.locator('.menu-btn').click();
    await page.locator('#mnav .lang-sw').click();
    const other = lang === 'ar' ? 'en' : 'ar';
    await expect(page).toHaveURL(new RegExp(`/${other}/playbook/.+`));
    await expect(page.locator('html')).toHaveAttribute('lang', other);
    await expect(page.locator('.art-body')).toBeVisible();
    await noOverflow(page);
  });

  for (const status of [200, 503]) {
    test(`${lang}: contact validation and delivery ${status}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      let calls = 0;
      await page.route('**/api/lead', async route => {
        calls++;
        expect(route.request().postDataJSON().lang).toBe(lang);
        await route.fulfill({ status, json: { ok: status === 200 } });
      });
      await loaded(page, `/${lang}/contact`);
      await page.locator('.ct-send').click();
      await expect(page.locator('input[type="tel"]')).toBeFocused();
      await expect(page.locator('#contact-phone-error')).toBeVisible();
      expect(calls).toBe(0);
      await page.locator('.ct-opts button').first().click();
      await page.locator('.ct-fields input[name="name"]').fill(lang === 'ar' ? 'اختبار الموقع' : 'Website QA');
      await page.locator('input[type="tel"]').fill('+966500000000');
      await page.locator('.ct-send').click();
      if (status === 200) await expect(page.locator('.ct-done')).toBeVisible();
      else {
        await expect(page.locator('p.gp-err[role="alert"]')).toBeVisible();
        await expect(page.locator('.ct-wa')).toHaveAttribute('href', /wa\.me/);
      }
      expect(calls).toBe(1);
      await noOverflow(page);
    });

    test(`${lang}: game plan preserves result and reports delivery ${status}`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.route('**/api/lead', route => route.fulfill({ status, json: { ok: status === 200 } }));
      await loaded(page, `/${lang}`);
      for (let i = 0; i < 3; i++) {
        await page.locator('.gp-q.on .gp-opts button').first().click();
        await expect(page.locator('.gp-stage > .gp-q').nth(i + 1)).toHaveClass(/\bon\b/);
      }
      await page.locator('.gp-q.on button[type="submit"]').click();
      await expect(page.locator('.gp input[type="tel"]')).toBeFocused();
      await page.locator('.gp input[type="tel"]').fill('+966500000000');
      await page.locator('.gp input[type="email"]').fill('qa@example.com');
      await page.locator('.gp-q.on button[type="submit"]').click();
      await expect(page.locator('.gp-plan')).toBeVisible();
      await expect(page.locator('.gp-note')).toContainText(status === 200 ? (lang === 'ar' ? 'وصلت خطتك' : 'Our team has your plan') : (lang === 'ar' ? 'ما وصلت' : "didn't reach"));
      if (status !== 200) await expect(page.locator('.gp-plan a[href*="wa.me"]')).toBeVisible();
      await noOverflow(page);
    });
  }

  for (const width of [390, 1440]) {
    test(`${lang}: accessibility ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['', '/work', '/services', '/contact', '/playbook', '/approach']) {
        await loaded(page, `/${lang}${route}`);
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); }
          window.scrollTo(0, 0);
        });
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        expect(result.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) })), route).toEqual([]);
      }
    });
  }
}

test('API rejects malformed leads and unauthorized revalidation', async ({ request }) => {
  for (const data of ['null', '[]', '"text"', '{}', '{"phone":"bad"}', '{']) {
    const response = await request.post('/api/lead', { data, headers: { 'Content-Type': 'application/json' } });
    expect(response.status(), data).toBe(400);
  }
  expect((await request.get('/api/lead')).status()).toBe(405);
  expect((await request.post('/api/revalidate')).status()).toBe(401);
  const work = await request.get('/api/work');
  expect(work.status()).toBe(200);
  expect((await work.json()).projects.length).toBeGreaterThan(0);
  expect((await request.get('/api/work/qa-does-not-exist')).status()).toBe(404);
});

test.describe('touch landscape', () => {
  test.use({ hasTouch: true, viewport: { width: 844, height: 390 } });
  for (const lang of ['en', 'ar']) {
    test(`${lang}: all mobile menu links remain reachable`, async ({ page }) => {
      await loaded(page, `/${lang}`);
      await page.locator('.menu-btn').tap();
      await expect(page.locator('#mnav')).toHaveCSS('overflow-y', 'auto');
      const switcher = page.locator('#mnav .lang-sw');
      await switcher.scrollIntoViewIfNeeded();
      const rect = await switcher.boundingBox();
      expect(rect.y).toBeGreaterThanOrEqual(0);
      expect(rect.y + rect.height).toBeLessThanOrEqual(391);
      await switcher.tap();
      await expect(page).toHaveURL(new RegExp(`/${lang === 'ar' ? 'en' : 'ar'}$`));
      await expect(page.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'false');
    });
  }
});

test('redirects, robots, sitemap and missing pages', async ({ request }) => {
  for (const [path, lang] of [['/', 'ar'], ['/', 'en']]) {
    const response = await request.get(path, { headers: { 'Accept-Language': lang }, maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(new RegExp(`/${lang}$`));
  }
  for (const lang of ['en', 'ar']) {
    expect((await request.get(`/${lang}/qa-does-not-exist`)).status()).toBe(404);
    const response = await request.get(`/${lang}/blog`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe(`/${lang}/playbook`);
  }
  expect((await request.get('/robots.txt')).status()).toBe(200);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain('<urlset');
});

test('all prerendered pages return successful responses', async ({ request }) => {
  const { routes } = require('../../.next/prerender-manifest.json');
  const paths = Object.keys(routes).filter(path => /^\/(en|ar)(\/|$)/.test(path));
  for (let i = 0; i < paths.length; i += 4) {
    const batch = paths.slice(i, i + 4);
    const responses = await Promise.all(batch.map(path => request.get(path)));
    responses.forEach((response, j) => expect(response.status(), batch[j]).toBe(200));
  }
});

test('navigation animations finish and scrolling resumes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await loaded(page, '/en');
  await expect(page.locator('.intro')).toHaveCount(0);
  await page.locator('.nav a[href="/en/services"]').click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(page.locator('.wipe')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.menu-btn').click();
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
});

test('project video loads and playback controls work', async ({ page, request }) => {
  const { projects } = await (await request.get('/api/work')).json();
  const project = projects.find(p => p.counts.videos > 0);
  expect(project).toBeTruthy();
  await loaded(page, `/en/work/${project.slug}`);
  const player = page.locator('.vp').first();
  const video = player.locator('video');
  await player.locator('.vp-big').click();
  await expect.poll(() => video.evaluate(v => v.currentTime), { timeout: 20000 }).toBeGreaterThan(0);
  await player.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
  await player.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect.poll(() => video.evaluate(v => v.muted)).toBe(true);
});
