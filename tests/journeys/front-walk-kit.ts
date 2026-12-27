// What the front walks share (rival-gap unit rv-front-walk): one real
// phone-sized browser over the running application. Each walk file
// starts its own application and closes it.
import path from "node:path";
import { mainText, signInAs, chromium, type Server }
  from "../../apps/web/tests/e2e/kit";

type Page = import("playwright").Page;
export const WEB = path.resolve(import.meta.dirname, "../../apps/web");
export const SHOTS = process.env["SHOTS"];

/** The browser and application of the walk file now running. */
export const front = {} as {
  browser: Awaited<ReturnType<typeof chromium.launch>>;
  app: Server | undefined;
};

export const as = async (person: string) => {
  const ctx = await front.browser.newContext({ viewport: { width: 390,
    height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const p = await ctx.newPage();
  await signInAs(p, front.app!.url, person);
  return { p, ctx };
};
export const shot = async (p: Page, name: string) => {
  if (SHOTS) await p.screenshot({ fullPage: true,
    path: path.join(SHOTS, `${name}.png`) });
};
export const fits = (p: Page) => p.evaluate(() =>
  document.documentElement.scrollWidth <= window.innerWidth);
export const arabic = async (p: Page) => {
  await p.click("form button[lang=ar]");
  await p.waitForSelector("html[dir=rtl]");
};
export const loaded = (p: Page) => p.locator("main img").evaluateAll((l) =>
  l.map((i) => (i as HTMLImageElement).naturalWidth > 0));
/** Looks at each picture, as a client scrolling does, and waits until
 * every one has finished or failed: a lazy one does not hold back the
 * page's load. A failed one has no width and fails the test. */
export const allLoaded = async (p: Page) => {
  for (const i of await p.locator("main img").all()) {
    await i.scrollIntoViewIfNeeded();
  }
  await p.waitForFunction(() => [...document.querySelectorAll("main img")]
    .every((i) => (i as HTMLImageElement).complete));
};
export const opened = async (p: Page, route: string) => {
  await p.goto(`${front.app!.url}${route}`);
  return mainText(p);
};
export const has = (p: Page, sel: string) => p.locator(sel).count();
export const stop = () => { front.app?.stop(); front.app = undefined; };
