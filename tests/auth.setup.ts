import { expect, test as setup } from '@playwright/test';
import { users } from '../src/data/users';
import { LoginPage } from '../src/pages/login.page';
import { STORAGE_STATE } from '../src/storage';

// Runs once before the suites. Every other test starts from this saved session, so the login
// form is exercised by the login tests only, and a slow login page slows one test, not all.
setup('log in and save the session', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(users.standard);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: STORAGE_STATE });
});
