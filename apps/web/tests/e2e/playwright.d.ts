// The pre-installed Playwright is found at run time by the machine's
// module path; no second copy is installed, so it has no types here.
declare module "playwright" {
  export const chromium: { launch(): Promise<any> };
  export type Page = any;
}
