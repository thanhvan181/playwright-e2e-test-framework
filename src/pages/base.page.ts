import type { Page } from '@playwright/test';
import { Header } from './components/header.component';

export abstract class BasePage {
  /** Path relative to BASE_URL, used by `open()`. */
  protected abstract readonly path: string;
  readonly header: Header;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
  }

  /**
   * Waits for DOMContentLoaded rather than `load`: third-party scripts on the demo
   * site can hold the load event for 30s+, and assertions auto-wait for elements anyway.
   */
  async open(): Promise<void> {
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
  }
}
