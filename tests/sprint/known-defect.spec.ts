import { catalogue } from '../../src/data/products';
import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';
import { SIGNED_OUT } from '../../src/storage';

test.use({ storageState: SIGNED_OUT });

// The demo site ships an account with deliberate bugs. This is how a known, open defect is
// kept in the suite: the test states the correct behaviour and is marked as expected to fail.
// The run stays green while the defect is open, and turns red on the day it is fixed, which
// is the reminder to remove the mark and promote the test.
test('the problem account can sort products by price', { tag: ['@sprint', '@C2'] }, async ({ loginPage, inventoryPage }) => {
  test.fail(true, 'Known defect: sorting does nothing for this account.');
  const cheapestFirst = [...catalogue].sort((a, b) => a.price - b.price).map((p) => `$${p.price.toFixed(2)}`);

  await loginPage.goto();
  await loginPage.login(users.problem);
  await inventoryPage.sortBy('lohi');

  await expect(inventoryPage.prices).toHaveText(cheapestFirst, { timeout: 3_000 });
});
