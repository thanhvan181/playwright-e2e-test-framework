import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { env } from './src/utils/env';
import { TIMEOUT } from './src/utils/constants';

const isCI = !!process.env.CI;

/** Optional installed-browser channel for the Chromium-based projects (see BROWSER_CHANNEL). */
const chromiumChannel = env.BROWSER_CHANNEL ? { channel: env.BROWSER_CHANNEL } : {};

/**
 * Reporters
 * - Local: HTML (open on demand) + list in terminal.
 * - CI:    blob (one per shard, merged later into a single HTML report),
 *          github (inline annotations on the PR), list (readable logs).
 * - Allure is always on; results from every shard are combined in CI.
 */
const reporters: ReporterDescription[] = [
  ...(isCI
    ? ([['blob'], ['github'], ['list']] as ReporterDescription[])
    : ([['html', { open: 'never' }], ['list']] as ReporterDescription[])),
  [
    'allure-playwright',
    {
      resultsDir: 'allure-results',
      detail: true,
      suiteTitle: true,
      environmentInfo: {
        TEST_ENV: env.TEST_ENV,
        BASE_URL: env.BASE_URL,
        NODE_VERSION: process.version,
        OS: process.platform,
      },
    },
  ],
];

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',

  /* Execution */
  fullyParallel: true,
  forbidOnly: isCI, // a stray test.only must never pass CI silently
  retries: isCI ? 2 : 0, // retries only in CI, so flakiness stays visible locally
  workers: env.WORKERS ? Number(env.WORKERS) : isCI ? '50%' : undefined,
  timeout: TIMEOUT.TEST,

  expect: {
    timeout: TIMEOUT.EXPECT,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01, // tolerate 1% anti-aliasing noise
      animations: 'disabled',
      caret: 'hide',
    },
  },

  /* Baselines: tests/visual/__screenshots__/<project>/<spec>/<name>.png
     (no OS suffix: baselines are always generated on Linux, see `npm run visual:update`) */
  snapshotPathTemplate: '{testDir}/visual/__screenshots__/{projectName}/{testFilePath}/{arg}{ext}',

  reporter: reporters,

  /* Defaults shared by every project */
  use: {
    baseURL: env.BASE_URL,
    testIdAttribute: 'data-qa', // the app under test exposes data-qa="..." hooks
    actionTimeout: TIMEOUT.ACTION,
    navigationTimeout: TIMEOUT.NAVIGATION,

    /* Debug artefacts — kept only when they are useful */
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: env.RECORD_VIDEO ? 'retain-on-failure' : 'off',
  },

  projects: [
    /* 1. Setup & teardown: prepare a logged-in user once, clean it up at the end */
    {
      name: 'setup',
      testMatch: /setup\/.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], ...chromiumChannel }, // logs in through a real browser
      teardown: 'cleanup',
    },
    {
      name: 'cleanup',
      testMatch: /setup\/.*\.teardown\.ts/,
    },

    /* 2. API tests — no browser launched, run in seconds */
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      use: { baseURL: env.API_BASE_URL },
    },

    /* 3. UI + hybrid E2E tests across the three browser engines */
    {
      name: 'chromium',
      testMatch: /(ui|e2e)\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], ...chromiumChannel },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testMatch: /(ui|e2e)\/.*\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testMatch: /(ui|e2e)\/.*\.spec\.ts/,
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },

    /* 4. Visual regression — ONE browser, FIXED viewport, for deterministic pixels */
    {
      name: 'visual',
      testMatch: /visual\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        ...chromiumChannel,
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
      },
    },
  ],
});
