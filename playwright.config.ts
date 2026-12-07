import { defineConfig, devices } from '@playwright/test';

// Spec §10.1 : Chromium + WebKit, à 390 px et 1 280 px, sur le build statique.
const viewports = { mobile: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };
const browsers = { chromium: devices['Desktop Chrome'], webkit: devices['Desktop Safari'] };

export default defineConfig({
  testDir: 'tests',
  testIgnore: 'unit/**',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4322', trace: 'on-first-retry' },
  projects: Object.entries(browsers).flatMap(([browser, device]) =>
    Object.entries(viewports).map(([size, viewport]) => ({
      name: `${browser}-${size}`,
      use: { ...device, viewport },
    })),
  ),
  webServer: {
    command: 'pnpm build && pnpm preview --port 4322 --ignore-lock',
    url: 'http://localhost:4322',
    reuseExistingServer: !process.env.CI,
  },
});
