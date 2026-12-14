import { test, expect } from '@fixtures';
import { buildUser } from '@data/user.factory';
import { TAG } from '@utils/constants';

test.describe('Users API', { tag: [TAG.API, TAG.ACCOUNT] }, () => {
  test('full account lifecycle: create → read → update → delete', { tag: TAG.SMOKE }, async ({ api }) => {
    const user = buildUser();

    await test.step('create', async () => {
      const res = await api.users.create(user);
      expect(res).toEqual({ responseCode: 201, message: 'User created!' });
    });

    await test.step('read by email', async () => {
      const res = await api.users.getByEmail(user.email);
      expect(res.responseCode).toBe(200);
      expect(res.user).toEqual(
        expect.objectContaining({ email: user.email, name: user.name, first_name: user.firstname }),
      );
    });

    await test.step('update', async () => {
      const res = await api.users.update({ ...user, city: 'Updated City' });
      expect(res).toEqual({ responseCode: 200, message: 'User updated!' });
      expect((await api.users.getByEmail(user.email)).user.city).toBe('Updated City');
    });

    await test.step('delete', async () => {
      const res = await api.users.remove(user);
      expect(res).toEqual({ responseCode: 200, message: 'Account deleted!' });
      expect((await api.users.getByEmail(user.email)).responseCode).toBe(404);
    });
  });

  test('verifyLogin accepts valid credentials', async ({ api, newUser }) => {
    const res = await api.users.verifyLogin(newUser);
    expect(res).toEqual({ responseCode: 200, message: 'User exists!' });
  });

  test('verifyLogin rejects a wrong password', async ({ api, newUser }) => {
    const res = await api.users.verifyLogin({ email: newUser.email, password: 'wrong-password' });
    expect(res).toEqual({ responseCode: 404, message: 'User not found!' });
  });

  test('creating a user with an existing email is rejected', async ({ api, newUser }) => {
    const res = await api.users.create(buildUser({ email: newUser.email }));
    expect(res.responseCode).toBe(400);
    expect(res.message).toBe('Email already exists!');
  });
});
