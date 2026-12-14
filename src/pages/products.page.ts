import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  protected readonly path = '/products';
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly cartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('.features_items h2.title');
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.cartModal = page.locator('#cartModal');
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
  }

  /** Product names shown in the grid (the static card, not the hover overlay). */
  productNames(): Locator {
    return this.productCards.locator('.productinfo p');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  /** Adds a product by id and waits for the confirmation modal. */
  async addToCart(productId: number, { thenViewCart = false } = {}): Promise<void> {
    await this.page.locator(`.productinfo a.add-to-cart[data-product-id="${productId}"]`).click();
    await this.cartModal.waitFor({ state: 'visible' });
    if (thenViewCart) {
      await this.viewCartLink.click();
      // The cart's click handlers are attached by scripts at the end of <body>:
      // wait for them before the next interaction, or clicks are silently lost.
      await this.page.waitForURL('**/view_cart', { waitUntil: 'domcontentloaded' });
    } else {
      await this.continueShoppingButton.click();
      await this.cartModal.waitFor({ state: 'hidden' });
    }
  }
}
