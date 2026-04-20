// 從自訂 fixture 匯入 test 和 expect，而不是從 @playwright/test 直接匯入。
// 這樣才能使用 loginPage、inventoryPage 等已注入的 page objects。
// 如果不小心從 @playwright/test 匯入，fixture 中定義的頁面物件就不會存在。
import { test, expect } from '../../fixtures/test.fixture';
import { getUser } from '../../utils/test-data';

// test.describe 把相關測試分組，讓 HTML report 和 CLI 輸出結構更清楚。
// 命名原則：描述「被測的功能區域」，而不是「我要做什麼」。
test.describe('SauceDemo login smoke tests', () => {
  // Smoke test：快速驗證頁面本身是否正常呈現，不涉及任何操作流程。
  // 這類測試的價值在於「頁面根本沒開」這種低階錯誤能第一時間被抓到。
  test('login form is visible on the home page', async ({ loginPage }) => {
    await loginPage.goto();

    await loginPage.expectLoaded();
  });

  // 驗證正常帳號可以成功登入並抵達商品頁。
  // 注意：loginPage 和 inventoryPage 都從 fixture 注入，
  // 它們共用同一個 page 物件，所以 loginPage 登入後，inventoryPage 能感知頁面已跳轉。
  test('standard user can log in successfully', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(getUser('standardUser'));

    await inventoryPage.expectLoaded();
  });

  // 驗證被鎖定的帳號會看到錯誤訊息，且登入按鈕仍然可見（不會跳轉離開登入頁）。
  // 最後這行 expect(loginPage.loginButton).toBeVisible() 是為了明確驗證「沒有跳轉」，
  // 不是多餘的，因為光驗證錯誤訊息無法排除「訊息一閃而過後頁面跳轉」的情境。
  test('locked out user sees an error message', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(getUser('lockedOutUser'));

    await loginPage.expectLoginError('Sorry, this user has been locked out.');
    await expect(loginPage.loginButton).toBeVisible();
  });
});
