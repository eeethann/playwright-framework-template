import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './src/storage';

const browser = { ...devices['Desktop Chrome'], storageState: STORAGE_STATE };

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // The site under test is public and not ours, so be polite: a few workers, not one per core.
  workers: 4,
  reporter: [['list'], ['html', { open: 'never' }], ['allure-playwright', { resultsDir: 'allure-results' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Logs in once and saves the session, so the other tests start already signed in.
    { name: 'setup', testMatch: 'auth.setup.ts' },

    // The stable suite gates a release. One retry in CI only, because the site is reached over
    // the public internet; a test that needed its retry is reported as flaky, not as passed.
    {
      name: 'stable',
      testDir: 'tests/stable',
      dependencies: ['setup'],
      retries: process.env.CI ? 1 : 0,
      use: browser,
    },

    // The sprint suite holds new tests until they have proved steady. It never gets a retry:
    // the point of this suite is to see every failure.
    {
      name: 'sprint',
      testDir: 'tests/sprint',
      dependencies: ['setup'],
      retries: 0,
      use: browser,
    },
  ],
});
