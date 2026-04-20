import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

// 結帳資訊用一個 type 描述，方便從 data/checkout.json 讀取後直接傳入。
type CheckoutInfo = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export class CheckoutPage extends BasePage {
  // Step one 頁面的元素
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  // Step two 頁面的元素
  readonly finishButton: Locator;
  readonly summaryItems: Locator;

  // 完成頁的元素
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.errorMessage = page.locator('[data-test="error"]');

    this.finishButton = page.locator('[data-test="finish"]');
    // 結帳頁的商品清單 class 跟 CartPage 相同，這是 SauceDemo 的設計。
    // 所以這裡同樣用 .cart_item 來定位。
    this.summaryItems = page.locator('.cart_item');

    this.completeHeader = page.locator('[data-test="complete-header"]');
  }

  // expectStepOneLoaded：確認已進入 step one 頁面。
  // 每個 step 都有獨立的 expectLoaded 方法，讓測試可以明確表達「我現在應該在哪一步」。
  async expectStepOneLoaded(): Promise<void> {
    await this.waitForUrl(/.*checkout-step-one.html/);
    await expect(this.firstNameInput).toBeVisible();
  }

  // fillInformation：填寫收件資訊並點 Continue。
  // 接受 CheckoutInfo 物件而非三個獨立參數，未來加欄位只需擴充型別。
  async fillInformation(info: CheckoutInfo): Promise<void> {
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.postalCodeInput.fill(info.postalCode);
    await this.continueButton.click();
  }

  // 錯誤訊息斷言，沿用跟 LoginPage.expectLoginError 相同的模式。
  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toContainText(message);
  }

  async expectStepTwoLoaded(): Promise<void> {
    await this.waitForUrl(/.*checkout-step-two.html/);
    await expect(this.finishButton).toBeVisible();
  }

  async expectSummaryItemCount(count: number): Promise<void> {
    await expect(this.summaryItems).toHaveCount(count);
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async expectCompleteLoaded(): Promise<void> {
    await this.waitForUrl(/.*checkout-complete.html/);
    // 成功頁顯示「Thank you for your order!」，用 toContainText 比 toHaveText 更穩定。
    await expect(this.completeHeader).toContainText('Thank you for your order!');
  }
}

