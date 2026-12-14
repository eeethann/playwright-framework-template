import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../src/fixtures';
import { SIGNED_OUT } from '../../src/storage';

/**
 * Accessibility checks with axe-core against the WCAG 2.1 A and AA rules.
 *
 * Each page has a list of the rules it is known to break, and the test fails on any rule that
 * is not on the list. That is how an existing product is brought under a check like this:
 * accept today's state, stop it from getting worse, then shorten the list. Both lists are
 * empty today, because these two pages pass every rule in the set.
 */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function brokenRules(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  return [...new Set(results.violations.map((violation) => violation.id))].sort();
}

test.describe('Accessibility', () => {
  test.describe('signed out', () => {
    test.use({ storageState: SIGNED_OUT });

    test('the login page breaks no new rules', { tag: ['@stable', '@C2'] }, async ({ loginPage, page }) => {
      const known: string[] = [];
      await loginPage.goto();
      await expect(loginPage.submit).toBeVisible();

      expect(await brokenRules(page)).toEqual(known);
    });
  });

  test('the product list breaks no new rules', { tag: ['@stable', '@C2'] }, async ({ inventoryPage, page }) => {
    const known: string[] = [];
    await inventoryPage.goto();
    await expect(inventoryPage.items.first()).toBeVisible();

    expect(await brokenRules(page)).toEqual(known);
  });
});
