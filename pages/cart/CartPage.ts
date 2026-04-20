import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "../base/BasePage";

export class CartPage extends BasePage {
  // pageTitle 用來驗證頁面確實載入到購物車頁，不是停在其他頁面
  readonly pageTitle: Locator;

  // cartItems 是購物車內的商品
  // 用 class selector 是因為 SauceDemo 沒有提供 data-test 給每個商品 row
  // 實際專案如果能讓開發加 data-test=“cart-item”，會更穩定
  readonly cartItems: Locator;

  // checkoutButton / continueShoppingButton 是購物車頁的兩個主要動作
  // 用 data-test 屬性來定位，因為按鈕文字可能被 i18n 影響，data-test 不會。
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.getByText('Your Cart');
    this.cartItems = page.locator('.cart_item');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  // goto 不是必要的，因為通常是從 InventoryPage 點購物車 icon 進來的
  // 但提供這個方法讓測試可以直接跳進來（前提是已經登入），方便獨立的 CartPage 測試
  async goto(): Promise<void> {
    await super.goto('/cart.html');
  }

  // expectLoaded 的順序是刻意：先等 URL，再等標題，最後可選的等清單
  // 這樣失敗訊息能明確告訴你是哪一步出問題
  async expectLoaded(): Promise<void> {
    await this.waitForUrl(/.*cart.html/);
    await expect(this.pageTitle).toBeVisible();
  }

  // 用數量斷言時用 toHaveCount，它是 auto-retrying 的斷言
  // 會等到數量符合預期才判定通過，不需要手動 waitFor 
  async expectItemCount(count: number): Promise<void> {
    await expect(this.cartItems).toHaveCount(count);
  }

  // 驗證購物車裡有特定商品
  // 用 filter + hasText 做 locator 過濾，是 playwright 推薦的組合寫法
  async expectItemInCart(itemName: string): Promise<void> {
    await expect(this.cartItems.filter({ hasText: itemName })).toBeVisible();
  }

  // 移除特定商品
  // 先用 filter 找到對應商品 row，再從 row 裡找到 Remove 按鈕
  // 這種 locator chaining 可以避免「點到別的商品的 remove 按鈕」的錯誤
  async removeItem(itemName: string): Promise<void> {
    const item = this.cartItems.filter({ hasText: itemName });
    await item.getByRole('button', { name: 'Remove' }).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}