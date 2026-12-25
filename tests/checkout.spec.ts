import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { users, products, customer } from '../test-data/data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(users.standard.username, users.standard.password);
  });

  test('user can buy two items and totals are correct', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await inventory.addToCart(products.backpack.id);
    await inventory.addToCart(products.bikeLight.id);

    await cart.open();
    await expect(cart.itemNames).toHaveText([products.backpack.name, products.bikeLight.name]);
    await cart.checkout();

    await checkout.fillDetails(customer.firstName, customer.lastName, customer.postalCode);

    const expectedItemTotal = products.backpack.price + products.bikeLight.price;
    const itemTotal = await checkout.amount(checkout.itemTotal);
    const tax = await checkout.amount(checkout.tax);
    const total = await checkout.amount(checkout.total);

    expect(itemTotal).toBeCloseTo(expectedItemTotal, 2);
    expect(total).toBeCloseTo(itemTotal + tax, 2);

    await checkout.finish();
    await checkout.expectOrderComplete();
  });

  test('first name is required', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await inventory.addToCart(products.backpack.id);
    await cart.open();
    await cart.checkout();
    await checkout.fillDetails('', customer.lastName, customer.postalCode);

    await expect(checkout.error).toContainText('First Name is required');
  });

  test('postal code is required', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await inventory.addToCart(products.backpack.id);
    await cart.open();
    await cart.checkout();
    await checkout.fillDetails(customer.firstName, customer.lastName, '');

    await expect(checkout.error).toContainText('Postal Code is required');
  });
});