import { test as base, expect, request as apiRequest } from '@playwright/test';
import { ApiClient } from '@api/index';
import { buildUser } from '@data/user.factory';
import { CartPage, CheckoutPage, HomePage, LoginPage, PaymentPage, ProductsPage } from '@pages/index';
import type { User } from '@app-types/user';
import { TIMEOUT } from '@utils/constants';
import { env } from '@utils/env';
import { blockAds } from '@utils/network';

type Pages = {
  homePage: HomePage;
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
};

type Fixtures = Pages & {
  /** API client bound to API_BASE_URL, usable from any project (UI included). */
  api: ApiClient;
  /** A fresh user created through the API and deleted after the test. */
  newUser: User;
};

export const test = base.extend<Fixtures>({
  context: async ({ context }, use) => {
    if (env.BLOCK_ADS) await blockAds(context);
    await use(context);
  },

  page: async ({ page }, use) => {
    // Cookie-consent banner shown to EU visitors: dismiss it whenever it appears.
    await page.addLocatorHandler(page.locator('.fc-consent-root'), async (banner) => {
      await banner
        .getByRole('button', { name: /consent|accept/i })
        .first()
        .click();
    });
    await use(page);
  },

  // eslint-disable-next-line no-empty-pattern -- Playwright requires object destructuring
  api: async ({}, use) => {
    const ctx = await apiRequest.newContext({ baseURL: env.API_BASE_URL, timeout: TIMEOUT.API });
    await use(new ApiClient(ctx));
    await ctx.dispose();
  },

  newUser: async ({ api }, use) => {
    const user = buildUser();
    const created = await api.users.create(user);
    expect(created.responseCode, created.message).toBe(201);
    await use(user);
    await api.users.remove(user); // best effort: ignore result, account may already be gone
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
});

export { expect };
