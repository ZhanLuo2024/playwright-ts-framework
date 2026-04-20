import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class InventoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;

  // cartLink 是右上角的購物車 icon，點擊後跳到 /cart.html
  // badge 是 icon 上顯示「已加入商品數量」的紅色小圓圈，沒有商品時不會出現
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    super(page);
    // getByText 適合文字內容穩定的標題，簡潔明瞭。
    // 如果頁面有多個相同文字，可加 { exact: true } 或改用更具體的 locator。
    this.pageTitle = page.getByText('Products');
    // 這裡使用 CSS class selector，因為 SauceDemo 沒有提供 data-test 屬性，
    // 也沒有合適的語意角色可以用 getByRole 定位商品清單。
    // 若是自己開發的系統，應優先在元素上加 data-test="inventory-item"。
    this.inventoryItems = page.locator('.inventory_item');
    this.cartLink = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
  }

  async expectLoaded(): Promise<void> {
    // waitForUrl 在最前面，確認頁面導向成功，再做後續 UI 斷言。
    // 這樣可以區分「頁面沒跳轉」和「跳轉成功但元素沒出現」兩種不同的失敗原因。
    await this.waitForUrl(/.*inventory.html/);
    await expect(this.pageTitle).toBeVisible();
    // 只斷言第一個商品可見，因為我們的目標是驗證「清單有資料」，而不是驗證「幾筆資料」。
    // 若需要驗證商品數量，可以在需要時加上 expect(this.inventoryItems).toHaveCount(N)。
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  // 把特定商品加到購物車
  // 用 filter + hasText 精準鎖定商品 row，避免點到別的商品的 Add to cart 
  // 這個寫法跟 CartPage.removeItem 是對稱的
  async addItemToCart(itemName: string): Promise<void> {
    const item = this.inventoryItems.filter({ hasText: itemName });
    await item.getByRole('button', { name: 'Add to cart' }).click();
  }

  // 驗證購物車 badge 上的數字
  // 用 toHaveText 而不是去讀 textContent 再對比，是因為 toHaveText 內建 auto-retry
  async expectCartBadgeCount(count: number): Promise<void> {
    await expect(this.cartBadge).toHaveText(String(count));
  }

  async gotoCart(): Promise<void> {
    await this.cartLink.click();
  }
}
