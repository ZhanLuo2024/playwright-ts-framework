import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

// 把這個 type 定義在這裡，而不是放到 utils，因為它只被 LoginPage 使用。
// 如果其他地方也需要操作登入憑證，再考慮移到共用型別檔。
type LoginCredentials = {
  username: string;
  password: string;
};

export class LoginPage extends BasePage {
  // 把 Locator 宣告成 class field，有兩個好處：
  // 1. 在 class 外部可以直接存取（例如測試中斷言 loginButton 是否可見）
  // 2. 只初始化一次，不會在每次呼叫方法時重複建立
  //
  // Locator 本身是 lazy 的：宣告時不會去找 DOM，呼叫 click/fill/expect 才真正查詢。
  // 所以在 constructor 裡初始化是安全的，不需要等頁面載入完。
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    // 優先使用 data-test 屬性作為 locator，因為它不隨 UI 改版而變動。
    // 如果應用程式沒有 data-test，才考慮 getByLabel 或 getByPlaceholder。
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    // 按鈕適合用 getByRole，因為它貼近使用者感知，也對無障礙測試友善。
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.locator('[data-test="error"]');
  }

  // 覆寫 BasePage 的 goto，把路徑封裝在頁面物件內部。
  // 測試只要呼叫 loginPage.goto()，不需要知道登入頁的實際 URL。
  async goto(): Promise<void> {
    await super.goto('/');
  }

  // expectLoaded 是「這個頁面是否已正確呈現」的斷言集合，
  // 讓測試可以用一行表達「我預期登入頁已載入完成」，而不是在測試裡散落多個 expect。
  async expectLoaded(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  // 接受 credentials 物件而非兩個獨立參數，方便從外部資料（如 users.json）直接傳入。
  // 這樣日後新增 remember me、2FA 欄位，只需擴充型別，不需更改方法簽章。
  async login(credentials: LoginCredentials): Promise<void> {
    await this.usernameInput.fill(credentials.username);
    await this.passwordInput.fill(credentials.password);
    await this.loginButton.click();
  }

  // 使用 toContainText 而非 toHaveText，因為錯誤訊息可能包含額外的 icon 文字或空白，
  // 只比對訊息的核心內容更穩定。
  async expectLoginError(message: string): Promise<void> {
    await expect(this.errorMessage).toContainText(message);
  }
}
