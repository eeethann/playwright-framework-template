import { products } from '../../src/data/products';
import { expect, test } from '../../src/fixtures';

test.describe('Cart', () => {
  test('the cart lists what was added', { tag: ['@stable', '@C1'] }, async ({ seedCart, cartPage }) => {
    await seedCart([products.backpack, products.redShirt]);
    await cartPage.goto();

    await expect(cartPage.names).toHaveText([products.backpack.name, products.redShirt.name]);
  });

  test('a product can be removed from the cart', { tag: ['@stable', '@C1'] }, async ({ seedCart, cartPage }) => {
    await seedCart([products.backpack, products.redShirt]);
    await cartPage.goto();

    await cartPage.remove(products.backpack.name);

    await expect(cartPage.names).toHaveText([products.redShirt.name]);
  });

  test('the customer can go back to the shop and keep the cart', { tag: ['@stable', '@C2'] }, async ({ seedCart, cartPage, inventoryPage, page }) => {
    await seedCart([products.onesie]);
    await cartPage.goto();

    await cartPage.continueShopping.click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
