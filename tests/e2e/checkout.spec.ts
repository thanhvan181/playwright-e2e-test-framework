import { test, expect } from '@fixtures';
import { buildPaymentCard } from '@data/user.factory';
import { TAG } from '@utils/constants';

/**
 * Hybrid E2E: the user is created through the API (fast, reliable precondition),
 * then the business-critical purchase journey runs through the real UI.
 */
test.describe('Checkout', { tag: [TAG.E2E, TAG.CHECKOUT] }, () => {
  test(
    'registered user places an order',
    { tag: TAG.SMOKE },
    async ({ newUser, loginPage, productsPage, cartPage, checkoutPage, paymentPage }) => {
      await test.step('log in', async () => {
        await loginPage.open();
        await loginPage.login(newUser);
        await expect(loginPage.header.loggedInAs).toContainText(newUser.name);
      });

      await test.step('add products to the cart', async () => {
        await productsPage.open();
        await productsPage.addToCart(1);
        await productsPage.addToCart(2, { thenViewCart: true });
        await expect(cartPage.rows).toHaveCount(2);
      });

      await test.step('review the order', async () => {
        await cartPage.proceedToCheckoutButton.click();
        await expect(checkoutPage.deliveryAddress).toContainText(newUser.address1);
        await expect(checkoutPage.deliveryAddress).toContainText(newUser.city);
        await expect(checkoutPage.orderRows).toHaveCount(2);
        await checkoutPage.commentInput.fill('Automated test order — please ignore.');
        await checkoutPage.placeOrderButton.click();
      });

      await test.step('pay', async () => {
        await paymentPage.pay(buildPaymentCard(newUser));
        await expect(paymentPage.orderPlaced).toBeVisible();
      });
    },
  );
});
