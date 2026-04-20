import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/auth/LoginPage';
import { InventoryPage } from '../pages/inventory/InventoryPage';
import { CartPage } from '../pages/cart/CartPage';
import { CheckoutPage } from '../pages/checkout/CheckoutPage';

// AppFixtures 定義「這個專案的 test 會多提供哪些東西」
// 每多一個 page object 就在這裡加一個欄位，typeScript 會自動推斷到 test callback
type AppFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

// test.extend 的核心概念：在 Playwright 原本的 test 基礎上，疊加我們自訂的 fixture。
// 每個 fixture 是一個 async function，結構是 ({ 依賴 }, use) => { ...; await use(值); }
// use(值) 是把這個值「交給 test 使用」，test 跑完後可以在 use 之後做 cleanup。
export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect } from '@playwright/test';
