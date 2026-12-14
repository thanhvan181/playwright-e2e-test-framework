import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  protected readonly path = '/';
  readonly slider: Locator;
  readonly featuredItems: Locator;

  constructor(page: Page) {
    super(page);
    this.slider = page.locator('#slider');
    this.featuredItems = page.locator('.features_items');
  }
}
