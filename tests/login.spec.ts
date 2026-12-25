import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.describe('Login', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('valid user can log in', async ({ page }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await new InventoryPage(page).expectLoaded();
  });

  test('locked out user sees an error', async () => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.expectError('locked out');
  });

  test('wrong password shows an error', async () => {
    await loginPage.login('standard_user', 'wrong_password');
    await loginPage.expectError('do not match');
  });

  test('empty form asks for a username', async () => {
    await loginPage.loginButton.click();
    await loginPage.expectError('Username is required');
  });
});