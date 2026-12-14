import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';
import { SIGNED_OUT } from '../../src/storage';

test.use({ storageState: SIGNED_OUT });

// New, and it depends on timing, so it waits in the sprint suite until it has shown it is
// steady. See docs/promotion.md for what it has to do to move to the stable suite.
test('the slow account still signs in within ten seconds', { tag: ['@sprint', '@C2'] }, async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  const started = Date.now();

  await loginPage.login(users.slow);
  await expect(inventoryPage.items.first()).toBeVisible({ timeout: 10_000 });

  expect(Date.now() - started).toBeLessThan(10_000);
  await expect(page).toHaveURL(/inventory\.html/);
});
