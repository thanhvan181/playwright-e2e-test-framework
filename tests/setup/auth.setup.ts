import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@fixtures';
import { buildUser } from '@data/user.factory';
import { AUTH_FILE, AUTH_USER_FILE } from '@utils/constants';

/**
 * Runs once before the browser projects:
 * 1. creates a dedicated user through the API (fast, no UI),
 * 2. logs in through the UI once and saves the session cookies,
 * so tests that need a signed-in user can start from `storageState: AUTH_FILE`.
 */
setup('create and sign in the shared user', async ({ api, loginPage, page }) => {
  const user = buildUser();
  const created = await api.users.create(user);
  expect(created.responseCode, created.message).toBe(201);

  fs.mkdirSync(path.dirname(AUTH_USER_FILE), { recursive: true });
  fs.writeFileSync(AUTH_USER_FILE, JSON.stringify(user, null, 2));

  await loginPage.open();
  await loginPage.login(user);
  await expect(loginPage.header.loggedInAs).toContainText(user.name);

  await page.context().storageState({ path: AUTH_FILE });
});
