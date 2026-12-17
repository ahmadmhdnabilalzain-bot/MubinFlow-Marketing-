// The browser, as the assisted runner sees it (LEDGER 4np): a few
// plain acts, so the real browser and the mock are the same to it.
// `screenshot` takes `{ mask: true }` and nothing else: every field is
// covered before the picture is taken, so no typed value is ever in
// one. The real adapter is `assisted-playwright.ts`.
export type PageRow = { type: string; name: string; value: string };

export interface AssistedPage {
  goto(url: string): Promise<void>;
  url(): string;
  /** Types the login into the sign-in form and presses its button. */
  signIn(user: string, pass: string): Promise<void>;
  /** True when the provider is asking for a sign-in code. */
  wantsCode(): Promise<boolean>;
  enterCode(code: string): Promise<void>;
  click(label: string): Promise<void>;
  openDomain(domain: string): Promise<void>;
  choose(label: string, value: string): Promise<void>;
  fill(label: string, value: string): Promise<void>;
  dnsOnly(): Promise<void>;
  /** The records now listed on the page. */
  rows(): Promise<PageRow[]>;
  screenshot(opts: { mask: true }): Promise<Uint8Array>;
  close(): Promise<void>;
}
