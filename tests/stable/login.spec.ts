import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';
import { SIGNED_OUT } from '../../src/storage';

// These tests are about signing in, so they start without the saved session.
test.use({ storageState: SIGNED_OUT });

test.describe('Login', () => {
  test('a customer can sign in', { tag: ['@stable', '@C0'] }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('a locked-out customer is told why', { tag: ['@stable', '@C1'] }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut);

    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('a wrong password is refused', { tag: ['@stable', '@C1'] }, async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard, 'not-the-password');

    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
  });

  const missing = [
    { field: 'username', username: '', password: 'anything', message: 'Epic sadface: Username is required' },
    { field: 'password', username: users.standard, password: '', message: 'Epic sadface: Password is required' },
  ];
  for (const { field, username, password, message } of missing) {
    test(`the ${field} is required`, { tag: ['@stable', '@C2'] }, async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login(username, password);

      await expect(loginPage.error).toHaveText(message);
    });
  }

  test('the shop cannot be opened without signing in', { tag: ['@stable', '@C1'] }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(loginPage.submit).toBeVisible();
    await expect(loginPage.error).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });
});
