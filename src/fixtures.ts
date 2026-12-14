import { test as base, expect } from '@playwright/test';
import type { Product } from './data/products';
import { CartPage } from './pages/cart.page';
import { CheckoutPage } from './pages/checkout.page';
import { InventoryPage } from './pages/inventory.page';
import { LoginPage } from './pages/login.page';

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /**
   * Puts products in the cart before the page loads, by writing the record the shop keeps in
   * the browser. A test about checkout then starts at checkout, and does not spend its time
   * (or its chances to fail) clicking through the shop first.
   */
  seedCart: (items: Product[]) => Promise<void>;
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  seedCart: async ({ page }, use) => {
    await use(async (items) => {
      await page.addInitScript((ids) => {
        window.localStorage.setItem('cart-contents', JSON.stringify(ids));
      }, items.map((item) => item.id));
    });
  },
});

export { expect };
