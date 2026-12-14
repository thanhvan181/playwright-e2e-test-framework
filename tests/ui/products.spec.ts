import { test, expect } from '@fixtures';
import { TAG } from '@utils/constants';

test.describe('Products', { tag: [TAG.UI, TAG.PRODUCTS] }, () => {
  test.beforeEach(async ({ productsPage }) => {
    await productsPage.open();
  });

  test('lists the same catalogue as the API', { tag: TAG.SMOKE }, async ({ productsPage, api }) => {
    const { products } = await api.products.getAll();

    await expect(productsPage.heading).toHaveText('All Products');
    await expect(productsPage.productCards).toHaveCount(products.length);
  });

  test('search shows only matching products', async ({ productsPage, api }) => {
    const term = 'jeans';
    const { products } = await api.products.search(term);

    await productsPage.search(term);

    await expect(productsPage.heading).toHaveText('Searched Products');
    await expect(productsPage.productNames()).toHaveText(products.map((p) => p.name));
  });
});
