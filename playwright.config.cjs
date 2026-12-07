const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 90000,
  expect: { timeout: 10000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.QA_BASE_URL || 'http://localhost:3100',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: ['chromium', 'firefox', 'webkit'].map(browserName => ({ name: browserName, use: { browserName } })),
  // QA_BASE_URL=http://localhost:3010 tests the Docker stack instead of starting a server.
  webServer: process.env.QA_BASE_URL
    ? undefined
    : {
        // output: 'standalone' -> run the built server (after `npm run build`).
        command: 'node scripts/start-standalone.mjs',
        env: { PORT: '3100', HOSTNAME: '127.0.0.1' },
        url: 'http://localhost:3100/en',
        reuseExistingServer: !process.env.CI,
        timeout: 60000,
      },
});
