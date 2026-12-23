// Every client screen in Arabic, on a phone (LEDGER 4rh): right to left,
// Arabic words or a held line marked as English, nothing cut at 390 px.
// The screens are read from the app folder, so a new one is visited too.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT, jobWorld } from "../job-world";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { payOrder, seedConceptDoc, seedPreviews } from "../concept-seed";
import { chromium, mainText, signInAs, startApp, type Server }
  from "./kit";
import unmarked from "./arabic-unmarked.json";

const CLIENT_DIR = path.resolve(import.meta.dirname,
  "../../src/app/client");
const SHOTS = process.env["ARABIC_SHOTS"];
// English a screen still shows with no mark. The list may only shrink:
// a new line fails, and so does a listed line that is no longer shown.
// ARABIC_WRITE=1 rewrites it from what the screens show now.
const KNOWN = unmarked as Record<string, string[]>;
const seen: Record<string, string[]> = {};
const LIST = path.resolve(import.meta.dirname, "arabic-unmarked.json");
const routes = readdirSync(CLIENT_DIR, { recursive: true })
  .map(String).filter((f) => /(^|\/)page\.tsx$/.test(f))
  .map((f) => `/client/${f.replace(/\/?page\.tsx$/, "")}`
    .replace(/\/$/, "")).sort();

// brand names, codes and the made-up client's own data
const DATA = ["MubinFlow", "Cloudflare", "GoDaddy", "WhatsApp Business",
  "Google Ads", "Google Business Profile", "TikTok Ads", "TikTok Ads Manager",
  "Meta Business Suite", "Business Center", "Kestrel Bakery", "Noor Owner",
  "Sami Member", "SEO and GEO", "Google Analytics", "Search Console"];

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: import("playwright").Page;
let ids: Record<string, string>;

beforeAll(async () => {
  const w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await seedConceptDoc(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  // a built site, so the job page shows its approval card
  const build = loadFixture("website-build");
  await w.kit.ports.store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: w.job, envelope: { ...(build["envelope"] as object),
      client: CLIENT, version: 60 }, body: build["body"] } as never);
  ids = { "[job]": w.job, "[order]": w.orderId, "[id]": "instagram" };
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3172);
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  await ctx.addCookies([{ name: "mf_locale", value: "ar", url: app.url }]);
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
}, 300_000);
afterAll(async () => {
  await browser?.close();
  app?.stop();
  if (process.env["ARABIC_WRITE"]) {
    writeFileSync(LIST, `${JSON.stringify(seen, null, 1)}\n`);
  }
});

/** What the page shows: English words not marked as English, and what
 * is wider than the phone or clipped. */
function read(data: string[]) {
  const english: string[] = [];
  const walk = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const at = n.parentElement!;
    if (at.closest('[lang="en"],script,style,noscript,nextjs-portal')
      || !at.checkVisibility()) continue;
    let t = n.textContent ?? "";
    for (const d of data) t = t.split(d).join(" ");
    t = t.replace(/\S+@\S+|https?:\/\/\S+|\S+\.(example|com|ae)\S*/g, " ");
    const found = t.match(
      /[A-Za-z][A-Za-z'-]+(?:[ ,.;:!?]+[A-Za-z][A-Za-z'-]+)+/g) ?? [];
    english.push(...found.map((f) => f.slice(0, 60).trim()));
  }
  const cut: string[] = [];
  const width = document.documentElement.clientWidth;
  const scrolls = (e: Element | null): boolean => !!e
    && (/(auto|scroll)/.test(getComputedStyle(e).overflowX)
      || scrolls(e.parentElement));
  for (const e of document.querySelectorAll("main, main *, header *")) {
    const h = e as HTMLElement;
    const r = h.getBoundingClientRect();
    if (!h.checkVisibility() || r.width < 2 || h.closest(".sr-only")) continue;
    const css = getComputedStyle(h);
    const clipped = css.overflowX === "hidden"
      && h.scrollWidth > h.clientWidth + 1 && !!h.innerText?.trim();
    const out = (r.right > width + 1 || r.left < -1)
      && !scrolls(h.parentElement);
    if (clipped || out) cut.push(`${h.tagName} ${h.innerText?.slice(0, 40)}`);
  }
  return { english, cut, wide: document.documentElement.scrollWidth > width };
}

describe("every client screen in Arabic on a phone", () => {
  it("finds the screens", () => {
    expect(routes.length).toBeGreaterThanOrEqual(25);
  });
  it.each(routes)("%s", async (route) => {
    const at = route.replace(/\[\w+\]/g, (k) => ids[k]!);
    const answer = await page.goto(`${app.url}${at}`);
    expect(answer?.status()).toBeLessThan(500);
    await mainText(page);
    // lines drawn by the browser itself arrive after the server's
    await page.waitForLoadState("networkidle");
    const html = page.locator("html");
    expect(await html.getAttribute("dir")).toBe("rtl");
    expect(await html.getAttribute("lang")).toBe("ar");
    expect(await page.locator("main").innerText()).toMatch(/[؀-ۿ]{3,}/);
    if (SHOTS) {
      await page.screenshot({ fullPage: true, path: path.join(SHOTS,
        `${route.replace(/\W+/g, "-").replace(/^-|-$/g, "")}.png`) });
    }
    const found = await page.evaluate(read, DATA);
    const english = [...new Set(found.english as string[])].sort();
    if (english.length) seen[route] = english;
    expect({ cut: found.cut, wide: found.wide })
      .toEqual({ cut: [], wide: false });
    if (!process.env["ARABIC_WRITE"]) {
      expect(english).toEqual([...(KNOWN[route] ?? [])].sort());
    }
  }, 150_000);
});
