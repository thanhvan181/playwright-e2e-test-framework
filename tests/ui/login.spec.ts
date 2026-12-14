import { test, expect } from '@fixtures';
import { AUTH_FILE, TAG } from '@utils/constants';

test.describe('Login', { tag: [TAG.UI, TAG.ACCOUNT] }, () => {
  test('user can log in and log out', { tag: TAG.SMOKE }, async ({ loginPage, newUser, page }) => {
    await loginPage.open();
    await loginPage.login(newUser);
    await expect(loginPage.header.loggedInAs).toContainText(newUser.name);

    await loginPage.header.logoutLink.click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.header.loginLink).toBeVisible();
  });

  test('wrong password shows an error', async ({ loginPage, newUser }) => {
    await loginPage.open();
    await loginPage.login({ email: newUser.email, password: 'wrong-password' });

    await expect(loginPage.loginError).toBeVisible();
    await expect(loginPage.header.loggedInAs).toBeHidden();
  });

  test('signup with an existing email is refused', async ({ loginPage, newUser }) => {
    await loginPage.open();
    await loginPage.startSignup('Someone Else', newUser.email);

    await expect(loginPage.signupError).toBeVisible();
  });
});

test.describe('Saved session', { tag: [TAG.UI, TAG.ACCOUNT] }, () => {
  test.use({ storageState: AUTH_FILE });

  test('shared user is already signed in', async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.header.loggedInAs).toBeVisible();
  });
});
