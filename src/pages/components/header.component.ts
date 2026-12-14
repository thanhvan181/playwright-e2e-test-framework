import type { Locator, Page } from '@playwright/test';

/** Top navigation bar, shared by every page. */
export class Header {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly loginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInAs: Locator;

  constructor(page: Page) {
    this.root = page.locator('#header');
    const nav = this.root.locator('.shop-menu');
    this.homeLink = nav.getByRole('link', { name: 'Home' });
    this.productsLink = nav.getByRole('link', { name: 'Products' });
    this.cartLink = nav.getByRole('link', { name: 'Cart' });
    this.loginLink = nav.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = nav.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = nav.getByRole('link', { name: 'Delete Account' });
    this.loggedInAs = nav.locator('li', { hasText: 'Logged in as' });
  }
}
