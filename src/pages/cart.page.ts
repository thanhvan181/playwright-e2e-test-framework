import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  protected readonly path = '/view_cart';
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutModal: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr');
    this.emptyMessage = page.locator('#empty_cart');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
  }

  row(productId: number): Locator {
    return this.page.locator(`#product-${productId}`);
  }

  quantity(productId: number): Locator {
    return this.row(productId).locator('.cart_quantity button');
  }

  async remove(productId: number): Promise<void> {
    await this.row(productId).locator('.cart_quantity_delete').click();
  }
}
