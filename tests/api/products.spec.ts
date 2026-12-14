import { test, expect } from '@fixtures';
import { TAG } from '@utils/constants';

test.describe('Products API', { tag: [TAG.API, TAG.PRODUCTS] }, () => {
  test('GET productsList returns the full catalogue', { tag: TAG.SMOKE }, async ({ api }) => {
    const body = await api.products.getAll();

    expect(body.responseCode).toBe(200);
    expect(body.products.length).toBeGreaterThan(0);
    for (const product of body.products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          price: expect.stringMatching(/^Rs\. \d+$/),
          brand: expect.any(String),
        }),
      );
    }
  });

  test('POST productsList is not supported', async ({ api }) => {
    const body = await api.products.postToProductsList();

    expect(body.responseCode).toBe(405);
    expect(body.message).toBe('This request method is not supported.');
  });

  test('GET brandsList returns brands', async ({ api }) => {
    const body = await api.products.getBrands();

    expect(body.responseCode).toBe(200);
    expect(body.brands.map((b) => b.brand)).toContain('Polo');
  });

  test('POST searchProduct returns only matching products', async ({ api }) => {
    const body = await api.products.search('top');

    expect(body.responseCode).toBe(200);
    expect(body.products.length).toBeGreaterThan(0);
    for (const product of body.products) {
      expect(`${product.name} ${product.category.category}`.toLowerCase()).toContain('top');
    }
  });

  test('POST searchProduct without a term is rejected', async ({ api }) => {
    const body = await api.products.searchWithoutTerm();

    expect(body.responseCode).toBe(400);
    expect(body.message).toContain('search_product parameter is missing');
  });
});
