import type { Page } from '@playwright/test';

// BasePage 是所有 Page Object 的共用基底。
// 設計原則：只放「每個頁面都需要」的最小共用能力，不要把它變成萬用工具箱。
// 一旦 BasePage 開始承載商業邏輯或頁面專屬操作，就代表責任邊界已經模糊。
export class BasePage {
  // protected readonly：子類可以存取 page，但外部不能，且不允許被覆寫。
  // 這是 Playwright POM 的標準 constructor injection 寫法。
  constructor(protected readonly page: Page) {}

  // protected：只開放給子類呼叫，不對外暴露。
  // 子類的 goto() 會呼叫這個方法，傳入自己的路徑（例如 '/' 或 '/cart.html'）。
  protected async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  // 用於驗證頁面跳轉是否成功。
  // 接受 string 或 RegExp，RegExp 適合 URL 含有動態 query string 或 hash 的情境。
  protected async waitForUrl(url: RegExp | string): Promise<void> {
    await this.page.waitForURL(url);
  }
}
