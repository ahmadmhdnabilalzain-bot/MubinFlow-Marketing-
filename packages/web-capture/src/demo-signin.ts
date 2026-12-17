// A demo sign-in for our own app only (LEDGER 4kg: the live run). The
// development form of apps/web lists made-up people; the capture picks
// one so the signed-in screens can be recorded. It is refused for any
// host that is not this machine, and it needs `allowLocal`: never a
// real account, never a rival, never a site that asked for a login.
import { chromium, type BrowserContext } from "playwright-core";
import { Refused } from "../../site-look/src/session";

const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** May this capture sign in? Only on this machine, only when local
 * pages are allowed and a person was named. */
export function demoSignInAllowed(url: string, o: { allowLocal?: boolean;
  demoSignIn?: string }): boolean {
  if (!o.demoSignIn) return false;
  if (!o.allowLocal) return false;
  try { return LOCAL.has(new URL(url).hostname.toLowerCase()); }
  catch { return false; }
}

/** Signs a throw-away browser in through the app's development form
 * and hands its cookies to the capture's own context. (The capture's
 * browser never submits a form, by design: the session is seeded.) */
export async function demoSignIn(context: BrowserContext, url: string,
  o: { allowLocal?: boolean; demoSignIn?: string; chromium?: string },
  exe: string): Promise<void> {
  if (!o.demoSignIn) return;
  if (!demoSignInAllowed(url, o)) throw new Refused("the demo sign-in is "
    + "for this machine's own app only (--local and a localhost address)");
  const browser = await chromium.launch({ executablePath: exe });
  try {
    const page = await (await browser.newContext()).newPage();
    await page.goto(new URL("/sign-in", url).href,
      { waitUntil: "load", timeout: 60000 });
    await page.selectOption("select", o.demoSignIn);
    await Promise.all([
      page.waitForURL((u) => !u.pathname.endsWith("/sign-in"),
        { timeout: 60000 }),
      page.click("form:has(select) button")]);
    await context.addCookies(await page.context().cookies());
  } finally { await browser.close().catch(() => undefined); }
}
