import { defineConfig } from '@playwright/test';
import { globalCache } from '@vitalets/global-cache';

const baseURL = 'http://localhost:3000';

export default defineConfig({
  testDir: 'test',
  globalSetup: globalCache.setup,
  globalTeardown: globalCache.teardown,
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL,
    screenshot: 'on',
  },
});
