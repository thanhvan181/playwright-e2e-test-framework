import path from 'node:path';

/** Root of the repository (src/utils -> ../../). */
export const ROOT_DIR = path.resolve(__dirname, '../..');

/** Storage state produced by tests/setup/auth.setup.ts and reused by UI tests. */
export const AUTH_FILE = path.join(ROOT_DIR, '.auth', 'user.json');

/**
 * Tags used with `--grep` to slice the suite.
 * - Level tags say WHAT KIND of test it is (api, ui, e2e, visual) and its priority (smoke).
 * - Feature tags say WHICH BUSINESS AREA it covers, across all levels,
 *   so `--grep @cart` runs every cart test whether it drives the API or the browser.
 */
export const TAG = {
  /* Level / priority */
  SMOKE: '@smoke',
  API: '@api',
  UI: '@ui',
  E2E: '@e2e',
  VISUAL: '@visual',

  /* Features */
  ACCOUNT: '@account',
  PRODUCTS: '@products',
  CART: '@cart',
  CHECKOUT: '@checkout',
} as const;

/** Timeouts (ms) — single source of truth for the whole framework. */
export const TIMEOUT = {
  TEST: 60_000,
  EXPECT: 10_000,
  ACTION: 15_000,
  NAVIGATION: 30_000,
  /** Per API request; the public demo backend can take several seconds under load. */
  API: 30_000,
} as const;

/** Credentials of the shared user created by auth.setup.ts, read by the teardown. */
export const AUTH_USER_FILE = path.join(ROOT_DIR, '.auth', 'user.credentials.json');
