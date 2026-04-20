import { test } from '../../fixtures/test.fixture';
import { getUser, getCheckoutInfo } from '../../utils/test-data';

test.describe('Checkout smoke tests', () => {
  // beforeEach 把「登入 + 加入商品 + 進入購物車 + 點 Checkout」這串前置動作集中起來。
  // 每個 checkout test 都從 step one 頁開始，測試本身只關注結帳流程，不重複寫前置步驟。
  test.beforeEach(async ({ loginPage, inventoryPage, cartPage }) => {
    await loginPage.goto();
    await loginPage.login(getUser('standardUser'));
    await inventoryPage.expectLoaded();
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.gotoCart();
    await cartPage.expectLoaded();
    await cartPage.proceedToCheckout();
  });

  test('can complete checkout with valid information', async ({ checkoutPage }) => {
    await checkoutPage.expectStepOneLoaded();
    await checkoutPage.fillInformation(getCheckoutInfo('default'));

    // Step two 是訂單確認頁，驗證商品數量有正確帶過來。
    await checkoutPage.expectStepTwoLoaded();
    await checkoutPage.expectSummaryItemCount(1);

    await checkoutPage.finish();

    // 成功頁是流程終點，出現就代表整條結帳鏈路走通。
    await checkoutPage.expectCompleteLoaded();
  });

  test('shows error when first name is missing', async ({ checkoutPage }) => {
    await checkoutPage.expectStepOneLoaded();

    // 故意填一筆空白 firstName，驗證表單驗證邏輯。
    // 這類 negative test 在 smoke 層放一兩個就好，主要目的是抓「驗證完全失效」這種大問題。
    await checkoutPage.fillInformation({
      firstName: '',
      lastName: 'Doe',
      postalCode: '12345',
    });

    await checkoutPage.expectError('First Name is required');
  });
});
