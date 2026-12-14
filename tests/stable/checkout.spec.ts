import { buildCustomer } from '../../src/data/customer.factory';
import { products, totalsFor } from '../../src/data/products';
import { expect, test } from '../../src/fixtures';

test.describe('Checkout', () => {
  // The one test that walks the whole way through the screens, as a customer would.
  test('a customer can buy a product', { tag: ['@stable', '@C0'] }, async ({ inventoryPage, cartPage, checkoutPage, page }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.openCart();
    await expect(cartPage.names).toHaveText([products.backpack.name]);

    await cartPage.checkout();
    await checkoutPage.submitCustomer(buildCustomer());
    await expect(checkoutPage.total).toHaveText(`Total: ${totalsFor([products.backpack]).total}`);

    await checkoutPage.finish();
    await expect(checkoutPage.confirmation).toHaveText('Thank you for your order!');
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('the order overview adds up the items and the tax', { tag: ['@stable', '@C1'] }, async ({ seedCart, checkoutPage }) => {
    const items = [products.backpack, products.bikeLight, products.fleeceJacket];
    const expected = totalsFor(items);
    await seedCart(items);
    await checkoutPage.goto();

    await checkoutPage.submitCustomer(buildCustomer());

    await expect(checkoutPage.names).toHaveText(items.map((item) => item.name));
    await expect(checkoutPage.subtotal).toHaveText(`Item total: ${expected.subtotal}`);
    await expect(checkoutPage.tax).toHaveText(`Tax: ${expected.tax}`);
    await expect(checkoutPage.total).toHaveText(`Total: ${expected.total}`);
  });

  const required = [
    { field: 'first name', customer: buildCustomer({ firstName: '' }), message: 'Error: First Name is required' },
    { field: 'last name', customer: buildCustomer({ lastName: '' }), message: 'Error: Last Name is required' },
    { field: 'postal code', customer: buildCustomer({ postalCode: '' }), message: 'Error: Postal Code is required' },
  ];
  for (const { field, customer, message } of required) {
    test(`the ${field} is required`, { tag: ['@stable', '@C1'] }, async ({ seedCart, checkoutPage, page }) => {
      await seedCart([products.onesie]);
      await checkoutPage.goto();

      await checkoutPage.submitCustomer(customer);

      await expect(checkoutPage.error).toHaveText(message);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('cancelling at the overview keeps the cart', { tag: ['@stable', '@C2'] }, async ({ seedCart, checkoutPage, inventoryPage, page }) => {
    await seedCart([products.boltShirt]);
    await checkoutPage.goto();
    await checkoutPage.submitCustomer(buildCustomer());

    await checkoutPage.cancelButton.click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
