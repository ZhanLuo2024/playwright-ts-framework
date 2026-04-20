// =============================================================================
// TypeScript 語法速查表（Playwright 專案情境）
// 這個檔案不會被執行，純粹作為語法參考用。
// =============================================================================


// =============================================================================
// 1. 基本型別
// =============================================================================

const name: string = 'Alice';
const age: number = 30;
const isActive: boolean = true;

// 不確定結構時先別用 any，優先用 unknown 或具體型別。
// any 會關掉型別檢查，strict 模式下應避免。
// const something: any = ...  ← 避免


// =============================================================================
// 2. type 與 interface
// =============================================================================

// type：適合描述資料形狀，也可以做 union、intersection。
type LoginCredentials = {
  username: string;
  password: string;
};

// interface：適合描述物件結構，可以被 class implements。
// 在 Playwright 專案裡，type 和 interface 大多數情況可以互換，
// 但 type 更常用於描述單純的資料結構。
interface UserProfile {
  id: number;
  email: string;
}

// union type：值可以是其中一種。
type Status = 'success' | 'error' | 'loading';

// 從物件的 key 自動產生 union type，避免手動維護兩份清單。
const users = { standardUser: {}, lockedOutUser: {} };
type UserKey = keyof typeof users; // 'standardUser' | 'lockedOutUser'


// =============================================================================
// 3. function 型別
// =============================================================================

// 明確寫出 return type，不要依賴推斷，讓意圖更清楚。
function add(a: number, b: number): number {
  return a + b;
}

// 沒有回傳值用 void。
function log(message: string): void {
  console.log(message);
}

// async function 回傳的是 Promise，沒有實際回傳值就是 Promise<void>。
async function fetchData(url: string): Promise<string> {
  return url; // 簡化示意
}


// =============================================================================
// 4. class
// =============================================================================

// class 是物件的藍圖，用 new 建立實例。
class Animal {
  // public：預設，任何地方都能存取。
  public name: string;

  // private：只有這個 class 內部可以存取，子類也不行。
  private secret: string = 'hidden';

  // protected：這個 class 和子類可以存取，外部不行。
  // Playwright 的 BasePage 就是用 protected readonly page。
  protected readonly id: number;

  constructor(name: string, id: number) {
    this.name = name;
    this.id = id;
  }

  // readonly：只能在 constructor 裡賦值，之後不能改。
  // Playwright Locator 宣告成 readonly 就是這個原因。
  readonly description: string = 'an animal';
}

// extends：繼承父類，子類自動擁有父類的 protected/public 成員。
class Dog extends Animal {
  constructor(name: string, id: number) {
    super(name, id); // 一定要先呼叫 super() 才能用 this
  }

  bark(): void {
    // 可以存取 protected 的 id，但不能存取 private 的 secret。
    console.log(`${this.name} (id: ${this.id}) barks`);
  }
}


// =============================================================================
// 5. export / import
// =============================================================================

// export：讓這個東西可以被其他檔案 import。
// 沒有 export 的東西只存在於這個檔案內。
export class ExamplePage {}

export type ExampleType = {
  value: string;
};

// import 寫法（實際在其他檔案裡用）：
// import { ExamplePage } from './ts-syntax-reference';
// import type { ExampleType } from './ts-syntax-reference';  ← 純型別用 import type


// =============================================================================
// 6. async / await
// =============================================================================

// async function 內部可以用 await 等待 Promise 完成。
// Playwright 的所有頁面操作都是非同步的，所以幾乎每個方法都要 async/await。
async function example(): Promise<void> {
  // await 讓程式等這行完成再繼續，不需要 .then() 串接。
  const result = await fetchData('https://example.com');
  console.log(result);
}


// =============================================================================
// 7. 陣列與泛型基礎
// =============================================================================

const names: string[] = ['Alice', 'Bob'];
const counts: number[] = [1, 2, 3];

// 泛型：讓函數或類別可以接受不同型別，但仍然保有型別安全。
// 這裡 T 是佔位符，呼叫時才決定是什麼型別。
function getFirst<T>(arr: T[]): T {
  return arr[0];
}

const firstName = getFirst<string>(['Alice', 'Bob']); // 回傳 string
const firstCount = getFirst<number>([1, 2, 3]);       // 回傳 number


// =============================================================================
// 8. spec 檔為什麼不需要 export（補充說明）
// =============================================================================

// spec 檔（橘色）是測試的入口點，Playwright 直接執行它，
// 沒有任何其他檔案會 import spec 檔，所以不需要 export 任何東西。
//
// 藍色的 pages/utils/fixtures 檔案會被 spec 檔 import，
// 所以需要 export 它們的 class 或 function。
//
// 簡單規則：
//   會被別人 import → 需要 export
//   自己是終點（被工具直接執行）→ 不需要 export
