import { test, expect } from '@fixtures';
import { TAG } from '@utils/constants';

/**
 * Baselines are generated on Linux only (`npm run visual:update`), so they match CI.
 * Dynamic regions (carousel, ad slots) are masked to keep the comparison deterministic.
 */
test.describe('Visual', { tag: TAG.VISUAL }, () => {
  test('home page header', async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.header.root).toHaveScreenshot('home-header.png');
  });

  test('login page forms', async ({ loginPage, page }) => {
    await loginPage.open();
    await expect(page.locator('#form')).toHaveScreenshot('login-forms.png', {
      mask: [page.locator('iframe, ins.adsbygoogle')],
    });
  });
});
