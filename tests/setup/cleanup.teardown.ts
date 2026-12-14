import fs from 'node:fs';
import { test as teardown } from '@fixtures';
import type { User } from '@app-types/user';
import { AUTH_USER_FILE } from '@utils/constants';

teardown('delete the shared user', async ({ api }) => {
  if (!fs.existsSync(AUTH_USER_FILE)) return; // setup failed before creating it
  const user = JSON.parse(fs.readFileSync(AUTH_USER_FILE, 'utf8')) as User;
  await api.users.remove(user);
  fs.rmSync(AUTH_USER_FILE);
});
