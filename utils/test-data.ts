import users from '../data/users.json';
import checkoutInfo from '../data/checkout.json';

// UserKey 和 UserCredentials：沿用原本的 pattern，從 users.json 自動推型別。
// keyof typeof 是 TypeScript 讀取 JSON 結構的標準做法，
// 改 JSON 時型別會同步更新，不會有 key 打錯編譯過卻執行噴錯的情況。
export type UserKey = keyof typeof users;
export type UserCredentials = (typeof users)[UserKey];

export function getUser(userKey: UserKey): UserCredentials {
  return users[userKey];
}

// CheckoutKey / CheckoutInformation：跟上面 User 完全對稱。
// 目前 checkout.json 只有 'default'，未來想加 'internationalUser'、'invalidZipUser'
// 只需要在 JSON 加一筆，型別自動擴充，呼叫端會有 autocomplete。
export type CheckoutKey = keyof typeof checkoutInfo;
export type CheckoutInformation = (typeof checkoutInfo)[CheckoutKey];

export function getCheckoutInfo(checkoutKey: CheckoutKey): CheckoutInformation {
  return checkoutInfo[checkoutKey];
}
