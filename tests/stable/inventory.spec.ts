import { catalogue, products } from '../../src/data/products';
import { expect, test } from '../../src/fixtures';
import type { SortOrder } from '../../src/pages/inventory.page';

const price = (amount: number) => `$${amount.toFixed(2)}`;

test.describe('Product list', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('every product is listed with its price', { tag: ['@stable', '@C0'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(catalogue.length);
    for (const product of catalogue) {
      await expect(inventoryPage.item(product.name).getByTestId('inventory-item-price')).toHaveText(
        price(product.price),
      );
    }
  });

  const byName = [...catalogue].sort((a, b) => a.name.localeCompare(b.name));
  // Two shirts cost the same, so a price sort is checked on the prices, not the names.
  const byPrice = [...catalogue].sort((a, b) => a.price - b.price);
  const orders: { order: SortOrder; label: string; names?: string[]; prices?: string[] }[] = [
    { order: 'az', label: 'name, A to Z', names: byName.map((p) => p.name) },
    { order: 'za', label: 'name, Z to A', names: byName.map((p) => p.name).reverse() },
    { order: 'lohi', label: 'price, low to high', prices: byPrice.map((p) => price(p.price)) },
    { order: 'hilo', label: 'price, high to low', prices: byPrice.map((p) => price(p.price)).reverse() },
  ];
  for (const { order, label, names, prices } of orders) {
    test(`products can be sorted by ${label}`, { tag: ['@stable', '@C1'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(order);

      if (names) await expect(inventoryPage.names).toHaveText(names);
      if (prices) await expect(inventoryPage.prices).toHaveText(prices);
    });
  }

  test('adding a product updates the cart count', { tag: ['@stable', '@C1'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toBeHidden();

    await inventoryPage.addToCart(products.backpack.name);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton(products.backpack.name)).toBeVisible();

    await inventoryPage.addToCart(products.onesie.name);
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('a product can be taken back out from the list', { tag: ['@stable', '@C2'] }, async ({ inventoryPage, seedCart, page }) => {
    await seedCart([products.bikeLight]);
    await page.reload();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeButton(products.bikeLight.name).click();

    await expect(inventoryPage.cartBadge).toBeHidden();
    await expect(inventoryPage.addButton(products.bikeLight.name)).toBeVisible();
  });

  test('a product page shows the same name and price', { tag: ['@stable', '@C2'] }, async ({ inventoryPage, page }) => {
    await inventoryPage.openProduct(products.fleeceJacket.name);

    await expect(page).toHaveURL(new RegExp(`inventory-item\\.html\\?id=${products.fleeceJacket.id}$`));
    await expect(page.getByTestId('inventory-item-name')).toHaveText(products.fleeceJacket.name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(price(products.fleeceJacket.price));
  });

  test('signing out ends the session', { tag: ['@stable', '@C1'] }, async ({ inventoryPage, loginPage, page }) => {
    await inventoryPage.logout();
    await expect(loginPage.submit).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
