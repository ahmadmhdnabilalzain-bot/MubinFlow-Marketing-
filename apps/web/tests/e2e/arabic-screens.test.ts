// Every client screen in Arabic, on a phone (LEDGER 4rh): right to left,
// Arabic words or a held line marked as English, nothing cut at 390 px.
// The screens are read from the app folder, so a new one is visited too.
import { createCited } from
  "../../../../packages/marketing/tests/marketing/services/inputs-kit";
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createCanvas } from "@napi-rs/canvas";
import { heldEnglish } from "./held-screens";
import { fileRecords } from
  "../../../../packages/worker-service/src/records";
import { CLIENT, jobWorld } from "../job-world";
import {
  logoEvents, logoOrderPorts, markLogoPaid, openLogoOrder, standInMakers,
} from "@payroll/marketing-worker-service";
import { loadFixture } from
  "../../../../packages/contract/tests/marketing-fixture";
import { payOrder, seedConceptDoc, seedPreviews } from "../concept-seed";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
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
let logo = "";

/** A paid logo order with its ideas, for the logo screen. */
async function seedLogo(w: Awaited<ReturnType<typeof jobWorld>>,
  folder: string): Promise<string> {
  const start = new Date(Date.now() + 2 * 86_400_000).toISOString();
  const c = await w.w.flow.choose(CLIENT, "lean",
    { start: start.slice(0, 10), days: 30 }, "logo-identity");
  if (!c.ok) throw new Error(c.message);
  const order = c.order.id, at = new Date().toISOString();
  await payOrder(w.kit, order);
  const r = fileRecords(path.join(folder, "service"));
  await openLogoOrder(r, { client: CLIENT, order, at, regulated: false });
  await markLogoPaid(r, CLIENT, order, { paid: true, event: { id: "e1",
    amount: 1000, currency: "AED", at } });
  const ev = logoEvents(r);
  const made = await logoOrderPorts(ev, standInMakers(r, ev.list),
    () => at).run(CLIENT, order, "routes", at);
  if (!made.ok) throw new Error(made.message);
  return order;
}

/** A watermark source picture and one month with a post shown. */
async function seedSeen(folder: string, job: string, order: string) {
  const dir = path.join(folder, "previews");
  mkdirSync(path.join(dir, CLIENT, job), { recursive: true });
  const c = createCanvas(800, 1600);
  c.getContext("2d").fillRect(40, 40, 700, 900);
  writeFileSync(path.join(dir, CLIENT, job, "preview.jpg"),
    c.toBuffer("image/jpeg"));
  const art = path.join(folder, "pieces", CLIENT, order);
  mkdirSync(art, { recursive: true });
  writeFileSync(path.join(art, "a.png"), c.toBuffer("image/png"));
  await fileRecords(path.join(folder, "service")).put("social-order",
    `${CLIENT}/${order}`, { step: "review", since: "2026-12-20T09:00:00Z",
      pieces: [{ id: "p1", platform: "instagram", kind: "post",
        day: "2026-12-28", time: "12:00", status: "waiting",
        shownAt: "2026-12-20T09:00:00Z", files: ["a.png"],
        caption: { ar: "خبز طازج من فرننا" }, hashtags: [] }] } as never);
  return { MARKETING_PREVIEW_FOLDER: dir,
    MARKETING_PREVIEW_KEY: "arabic-screens-key-0123456789abcdef" };
}

beforeAll(async () => {
  process.env["MARKETING_SIGNUP_SERVICES"] = "website,organic-social";
  const w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await seedConceptDoc(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  // a built site, so the job page shows its approval card
  const build = loadFixture("website-build");
  await createCited(w.kit.ports.store, CLIENT, { client: CLIENT,
    jobNumber: w.job, envelope: { ...(build["envelope"] as object),
      client: CLIENT, version: 60 }, body: build["body"] } as never);
  // the study screen is for a content order: the client has one too
  const later = new Date(Date.now() + 90 * 86_400_000).toISOString();
  const social = await w.w.flow.choose(CLIENT, "standard",
    { start: later.slice(0, 10), days: 45 }, "organic-social");
  if (!social.ok) throw new Error(social.message);
  ids = { "[job]": w.job, "[order]": w.orderId, "[id]": "instagram" };
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  logo = await seedLogo(w, folder);
  const preview = await seedSeen(folder, w.job, w.orderId);
  await w.kit.close();
  app = await startApp(folder, 3172, preview);
  browser = await chromium.launch();
  await phone();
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
  const WORDS = /[A-Za-z][A-Za-z'-]+(?:[ ,.;:!?]+[A-Za-z][A-Za-z'-]+)*/g;
  const look = (raw: string) => {
    let t = raw;
    for (const d of data) t = t.split(d).join(" ");
    t = t.replace(
      /\S+@\S+|https?:\/\/\S+|\S+\.(example|com|ae)\S*/g, " ");
    english.push(...(t.match(WORDS) ?? [])
      .map((f) => f.slice(0, 60).trim()));
  };
  const marked = (e: Element) => e.closest(
    '[lang="en"],script,style,noscript,nextjs-portal')
    || !e.checkVisibility();
  const walk = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!marked(n.parentElement!)) look(n.textContent ?? "");
  }
  for (const name of ["placeholder", "aria-label", "title", "alt"]) {
    for (const e of document.querySelectorAll(`body [${name}]`)) {
      if (!marked(e)) look(e.getAttribute(name)!);
    }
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

/** The screen really is the one asked for, in Arabic, whole. */
async function check(route: string, at: string) {
  const answer = await page.goto(`${app.url}${at}`);
  expect(answer?.status()).toBe(200);
  await mainText(page);
  // lines drawn by the browser itself arrive after the server's
  await page.waitForLoadState("networkidle");
  expect(new URL(page.url()).pathname).toBe(at);
  expect(await page.locator("main .bg-app-bad-wash[role=alert]").count(),
    "a could-not-do box, not the screen").toBe(0);
  const html = page.locator("html");
  expect(await html.getAttribute("dir")).toBe("rtl");
  expect(await html.getAttribute("lang")).toBe("ar");
  expect(await page.locator("main").innerText())
    .toMatch(/[\u0600-\u06ff]{3,}/);
  if (SHOTS) {
    await page.screenshot({ fullPage: true, path: path.join(SHOTS,
      `${route.replace(/\W+/g, "-").replace(/^-|-$/g, "")}.png`) });
  }
  const found = await page.evaluate(read, DATA);
  const held = heldEnglish(route);
  const english = [...new Set(found.english as string[])]
    .filter((line) => !held.has(line)).sort();
  if (english.length) seen[route] = english;
  expect({ cut: found.cut, wide: found.wide })
    .toEqual({ cut: [], wide: false });
  if (!process.env["ARABIC_WRITE"]) {
    expect(english).toEqual([...(KNOWN[route] ?? [])].sort());
  }
}

/** A signed-in owner's phone, reading Arabic. */
async function phone() {
  const ctx = await browser.newContext({ viewport: { width: 390,
    height: 844 } });
  page = await ctx.newPage();
  await signInAs(page, app.url, "owner");
  await ctx.addCookies([{ name: "mf_locale", value: "ar", url: app.url }]);
}

const PIECE = "/client/piece/[id]";
// an address kept for old links, not a screen (LEDGER 4br)
const MOVED: Record<string, string> = {
  "/client/questions": "/client/setup" };

describe("every client screen in Arabic on a phone", () => {
  it("finds the screens", () => {
    expect(routes.length).toBeGreaterThanOrEqual(25);
  });
  it.each(Object.entries(MOVED))("%s sends on to %s", async (from, to) => {
    await page.goto(`${app.url}${from}`);
    // the move is sent with the streamed page: wait for it to happen
    await page.waitForURL(`${app.url}${to}`, { timeout: 90_000 });
    await mainText(page);
  }, 150_000);
  const screens = routes.filter((r) => r !== PIECE && !MOVED[r]);
  it.each(screens)("%s", async (route) => {
    await check(route, route.replace(/\[\w+\]/g, (k) =>
      route.startsWith("/client/logo/") ? logo : ids[k]!));
  }, 150_000);
});

// a post a client can open comes from the pilot's own scripted run
describe("the screen of one post", () => {
  beforeAll(async () => {
    app.stop();
    const folder = makeRun();
    const r = spawnSync("npx", ["tsx", "scripts/add-pieces.ts", folder],
      { cwd: path.resolve(import.meta.dirname, "../.."), encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
    app = await startApp(folder, 3174);
    await phone();
  }, 300_000);

  it(PIECE, async () => {
    await check(PIECE,
      "/client/piece/00000000-0000-4000-8000-000000b00001");
  }, 150_000);
});
