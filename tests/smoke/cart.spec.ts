import { test } from '../../fixtures/test.fixture';
import { getUser } from '../../utils/test-data';

test.describe('Cart smoke tests', () => {
  // beforeEach 先登入，因為購物車測試都需要「已登入」狀態。
  // 注意 Playwright 每個 test 預設有獨立 browser context，這裡的登入不會汙染其他 test。
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(getUser('standardUser'));
    await inventoryPage.expectLoaded();
  });

  test('adding an item updates the cart badge', async ({ inventoryPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');

    // 加入購物車後，badge 應該顯示 1。
    // expectCartBadgeCount 內部用 toHaveText，會自動 retry 到數字出現為止。
    await inventoryPage.expectCartBadgeCount(1);
  });

  test('item appears in the cart page after adding', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.gotoCart();

    // 驗收順序：先等頁面載入，再驗證商品清單內容。
    // 如果順序反了，可能還在前一頁就跑 assertion，會誤判失敗。
    await cartPage.expectLoaded();
    await cartPage.expectItemCount(1);
    await cartPage.expectItemInCart('Sauce Labs Backpack');
  });

  test('removing an item empties the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.gotoCart();
    await cartPage.expectLoaded();

    await cartPage.removeItem('Sauce Labs Backpack');

    // 移除後購物車應該是空的。
    // toHaveCount(0) 是驗證「清單為空」的標準寫法，比用 .count() + expect 更穩。
    await cartPage.expectItemCount(0);
  });

  test('continue shopping returns to inventory', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.gotoCart();
    await cartPage.expectLoaded();

    await cartPage.continueShopping();

    // 驗證真的回到商品頁，而不是卡在購物車頁。
    await inventoryPage.expectLoaded();
  });
});
