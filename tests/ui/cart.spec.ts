import { test, expect } from '@fixtures';
import { TAG } from '@utils/constants';

// Guest cart: stored in the browser session, so every test gets an isolated cart.
test.describe('Cart', { tag: [TAG.UI, TAG.CART] }, () => {
  test(
    'adding the same product twice increments its quantity',
    { tag: TAG.SMOKE },
    async ({ productsPage, cartPage }) => {
      await productsPage.open();
      await productsPage.addToCart(1);
      await productsPage.addToCart(1, { thenViewCart: true });

      await expect(cartPage.rows).toHaveCount(1);
      await expect(cartPage.quantity(1)).toHaveText('2');
    },
  );

  test('products can be removed from the cart', async ({ productsPage, cartPage }) => {
    await productsPage.open();
    await productsPage.addToCart(1);
    await productsPage.addToCart(2, { thenViewCart: true });
    await expect(cartPage.rows).toHaveCount(2);

    await cartPage.remove(1);

    await expect(cartPage.row(1)).toBeHidden();
    await expect(cartPage.row(2)).toBeVisible();
  });

  test('a guest is asked to log in at checkout', async ({ productsPage, cartPage }) => {
    await productsPage.open();
    await productsPage.addToCart(1, { thenViewCart: true });

    await cartPage.proceedToCheckoutButton.click();

    await expect(cartPage.checkoutModal).toBeVisible();
    await expect(cartPage.checkoutModal.getByRole('link', { name: 'Register / Login' })).toBeVisible();
  });
});
