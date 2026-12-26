// SOC-17 (LEDGER 4uk, 4ul, 4vf): the content order's form. Platform
// tick-boxes with logos and handles, preset goals, package 1 (four a
// week) or 2 (seven), the picked package's price last (4vf: AED 5,000 or
// 8,000 a month, no other price), the record written once per
// order, a missing handle refused. The data path runs on a real host
// folder; the page is rendered as the page is.
import { marketingClientLine } from "@payroll/contract";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { prerender } from "react-dom/static";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi }
  from "vitest";
import {
  fileRecords, memoryRecords,
} from "../../../packages/worker-service/src/records";
import {
  checkSocialForm, piecesForPackage, readSocialForm, SOCIAL_GOALS,
  SOCIAL_PLATFORMS, writeSocialForm,
} from "../../../packages/host-prod/src/social-form";
import list from "../../../org/client-arabic/held-list.json";
import { SOCIAL } from "../src/lib/platforms";
import { signupWorld } from "../src/server/signup";
import { CLIENT, jobWorld } from "./job-world";

const FOLDER = fs.mkdtempSync(path.join(os.tmpdir(), "sform-"));
process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;

const hoisted = vi.hoisted(() => ({
  lang: { value: "en" as "en" | "ar" },
  seat: { value: null as null | Record<string, unknown> } }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => hoisted.lang.value }));
vi.mock("../src/server/seat", () => ({
  requireSeat: async () => hoisted.seat.value }));
vi.mock("../src/app/start/social/actions", () => ({
  sendSocialForm: async () => undefined,
  sendFirstDay: async () => undefined,
  sendVideoSplit: async () => undefined }));

import { fileSocialForm, filedForm, ordersOf, startStudy }
  from "../src/server/data/social-form-write";
import Page from "../src/app/start/social/page";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
/** The client's content order: picked by its service id, apart from
 * the website order the world opens. */
let social = "";
beforeAll(async () => {
  w = await jobWorld();
  const start = new Date(Date.now() + 90 * 86_400_000).toISOString()
    .slice(0, 10);
  const c = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
    "organic-social");
  if (!c.ok) throw new Error(c.message);
  social = c.order.id;
}, 120_000);
afterAll(async () => { await w?.kit.close(); });
beforeEach(() => { hoisted.lang.value = "en";
  hoisted.seat.value = w?.owner ?? null; });

const ok = { platforms: [{ platform: "instagram", handle: "@kestrel.bakes" },
  { platform: "tiktok", handle: "kestrelbakes" }], goal: "orders",
package: 1 };

describe("the checks", () => {
  it("offers the platforms of the page, and presets for the goal", () => {
    expect([...SOCIAL_PLATFORMS]).toEqual([...SOCIAL]);
    expect(SOCIAL_GOALS.length).toBeGreaterThan(3);
  });
  it("takes platforms with handles, a preset goal and package 1 or 2",
    () => {
      const c = checkSocialForm(ok);
      expect(c.ok && c.form).toEqual({ platforms: [{ platform: "instagram",
        handle: "kestrel.bakes" }, { platform: "tiktok",
        handle: "kestrelbakes" }], goal: "orders", package: 1, answers: {} });
      expect(checkSocialForm({ ...ok, package: 2 }).ok).toBe(true);
    });
  it("refuses a missing handle, naming the platform", () => {
    const c = checkSocialForm({ ...ok, platforms: [
      { platform: "instagram", handle: "  @ " }] });
    expect(c).toMatchObject({ ok: false, code: "missing-handle",
      field: "instagram" });
  });
  it("refuses no platform, a link, an unknown platform, a goal that is "
    + "not a preset and a package that is not 1 or 2", () => {
    const code = (i: object) => { const c = checkSocialForm(
      { ...ok, ...i } as never); return c.ok ? "ok" : c.code; };
    expect(code({ platforms: [] })).toBe("no-platform");
    expect(code({ platforms: [{ platform: "instagram",
      handle: "https://instagram.com/x" }] })).toBe("bad-handle");
    expect(code({ platforms: [{ platform: "myspace", handle: "x1" }] }))
      .toBe("bad-platform");
    expect(code({ goal: "make me rich" })).toBe("bad-goal");
    expect(code({ package: 3 })).toBe("bad-package");
    expect(code({ package: 0 })).toBe("bad-package");
  });
  it("sizes the month: 12 for package 1, 24 for package 2 (5dj)", () => {
    expect(piecesForPackage(1, 28)).toBe(12);
    expect(piecesForPackage(2, 28)).toBe(24);
    expect(piecesForPackage(2, 90)).toBe(24);
  });
  it("takes a first day 5 working days after now and package 2's split (4wm, "
    + "4wn)", () => {
    const now = "2026-12-21T08:00:00.000Z";
    const p2 = { ...ok, package: 2 };
    const code = (i: object) => { const c = checkSocialForm(
      { ...p2, ...i } as never, now); return c.ok ? "ok" : c.code; };
    expect(code({ firstDay: "2026-12-28" })).toBe("ok");
    expect(code({ firstDay: "2026-12-25" })).toBe("bad-first-day");
    expect(code({ firstDay: "soon" })).toBe("bad-first-day");
    expect(code({ videoSplit: { motion: 4, cinematic: 8 } })).toBe("ok");
    expect(code({ videoSplit: { motion: 5, cinematic: 8 } }))
      .toBe("bad-split");
    const c = checkSocialForm({ ...ok, videoSplit: { motion: 8,
      cinematic: 8 } } as never, now);
    expect(c).toMatchObject({ ok: false, code: "bad-split" });
    const w = checkSocialForm({ ...p2, firstDay: "2026-12-25" } as never,
      now);
    if (!w.ok) expect(w.message).toMatch(/5 working days after you pay/);
  });
});

describe("the record is written once per order", () => {
  it("files it, refuses a second, and keeps the first", async () => {
    const r = memoryRecords();
    expect((await writeSocialForm(r, "c1", "o1", ok)).ok).toBe(true);
    const again = await writeSocialForm(r, "c1", "o1",
      { ...ok, package: 2 });
    expect(again).toMatchObject({ ok: false, code: "already-filed" });
    expect((await readSocialForm(r, "c1", "o1"))?.package).toBe(1);
    expect((await writeSocialForm(r, "c1", "o2", ok)).ok).toBe(true);
  });
  it("writes nothing when a check fails", async () => {
    const r = memoryRecords();
    await writeSocialForm(r, "c1", "o1", { ...ok, goal: "x" });
    expect(await r.list("social-form")).toEqual([]);
  });
  it("holds no price: the order's package names it (4vf)", async () => {
    const r = memoryRecords();
    await writeSocialForm(r, "c1", "o1", ok);
    expect(JSON.stringify(await r.list("social-form")))
      .not.toMatch(/price|aed|fils|amount/i);
  });
});

describe("the data path, for the seat's own order", () => {
  it("files nothing when the package cannot be put on the order",
    async () => {
      const world = await signupWorld();
      const down = vi.spyOn(world, "stampPackage")
        .mockRejectedValue(new Error("store down"));
      const logged = vi.spyOn(console, "error")
        .mockImplementation(() => {});
      const r = await fileSocialForm(w.owner, social, ok);
      expect(r).toMatchObject({ ok: false, code: "unavailable" });
      expect(logged).toHaveBeenCalled();
      const f = await filedForm(w.owner, social);
      expect(f.ok && f.value).toBeUndefined();
      down.mockRestore();
      logged.mockRestore();
    });
  it("files in the service's records, once, for an order of the client",
    async () => {
      const a = await fileSocialForm(w.owner, social, ok);
      expect(a.ok).toBe(true);
      const read = await readSocialForm(fileRecords(path.join(FOLDER,
        "service")), CLIENT, social);
      expect(read).toMatchObject({ goal: "orders", package: 1 });
      const b = await fileSocialForm(w.member, social, ok);
      expect(b).toMatchObject({ ok: false, code: "already-filed" });
      const f = await filedForm(w.owner, social);
      expect(f.ok && f.value?.platforms.length).toBe(2);
    });
  it("offers the content order by its service id, not the website "
    + "order, and queues the study once the form is filed", async () => {
    expect(await ordersOf(w.owner)).toEqual([social]);
    expect(await ordersOf(w.owner)).not.toContain(w.orderId);
    expect(await fileSocialForm(w.owner, w.orderId, ok))
      .toMatchObject({ ok: false, code: "not-found" });
  });
  it("queues the study under the order's own key, once", async () => {
    const put: { client: string; kind: string; key: string;
      payload: unknown }[] = [];
    const prod = { queue: { enqueue: async (x: typeof put[number]) => {
      put.push(x); } } };
    await startStudy({ prod }, CLIENT, social);
    expect(put).toEqual([{ client: CLIENT, kind: "profile-study",
      key: `study:${social}`, payload: { order: social } }]);
    // a host with no queue, or a queue that refuses, never undoes the form
    await startStudy({}, CLIENT, social);
    await startStudy({ prod: { queue: { enqueue: async () => {
      throw new Error("down"); } } } }, CLIENT, social);
  });
  it("refuses an order that is not the client's", async () => {
    const r = await fileSocialForm(w.owner, "someone-elses-order", ok);
    expect(r).toMatchObject({ ok: false, code: "not-found" });
  });
  it("names the platform of a missing handle", async () => {
    const r = await fileSocialForm(w.owner, social, { ...ok,
      platforms: [{ platform: "tiktok", handle: "" }] });
    expect(r).toMatchObject({ ok: false, code: "missing-handle",
      field: "tiktok" });
  });
});

/** A line as the Arabic page must show it: its judged Arabic, or the
 * English while it is held (4wa). */
const ar = (k: string) => marketingClientLine(`app-start-social.${k}`).ar;

/** A service folder where no form is filed yet. */
const fresh = () => { process.env["MARKETING_SERVICE_FOLDER"] =
  fs.mkdtempSync(path.join(os.tmpdir(), "sform-page-")); };
const html = async (q: Record<string, string> = {}) => {
  const el = await Page({ searchParams: Promise.resolve(q) });
  const { prelude } = await prerender(el as never);
  return new Response(prelude as never).text();
};
const plain = (h: string) => h.replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ");

describe("the page", () => {
  it("shows a mark and a handle box for every platform, the preset goals "
    + "and both packages", async () => {
    fresh();
    const h = await html();
    for (const p of SOCIAL) {
      expect(h).toContain(`data-logo="${p}"`);
      expect(h).toContain(`name="handle-${p}"`);
      expect(h).toContain(`name="on-${p}"`);
    }
    for (const g of SOCIAL_GOALS) expect(h).toContain(`value="${g}"`);
    expect(h).toContain('name="package" value="1"');
    expect(h).toContain('name="package" value="2"');
    expect(plain(h)).toContain("Three posts a week");
    expect(plain(h)).toContain("Six posts a week");
  });
  it("shows the price of each package last, and no other price (4vf)",
    async () => {
      fresh();
      const h = await html();
      expect(plain(h)).toContain("Package 1 : AED 5,000.00 a month");
      expect(plain(h)).toContain("Package 2 : AED 8,000.00 a month");
      expect(plain(h).match(/AED [\d,.]+/g)).toEqual(
        ["AED 5,000.00", "AED 8,000.00"]);
      // the price comes after the packages, before the save button
      expect(h.indexOf('id="price-2"')).toBeGreaterThan(
        h.indexOf('name="package" value="2"'));
      expect(h.indexOf('id="price-2"')).toBeLessThan(
        h.indexOf('type="submit"'));
    });
  it("shows the price of the package kept after a refusal", async () => {
    fresh();
    const h = await html({ e: "missing-handle", p: "tiktok",
      package: "2" });
    expect(h).toMatch(/id="pkg-2"[^>]*checked|checked=""[^>]*id="pkg-2"/);
  });
  it("is in Arabic, says a filed form is saved and shows the price "
    + "of the filed package, with a note that payment follows the brief",
  async () => {
    process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;
    hoisted.lang.value = "ar";
    const h = await html();
    expect(h).toMatch(/[\u0600-\u06FF]/);
    expect(plain(h)).toContain(ar("saved"));
    expect(plain(h)).toMatch(new RegExp(`${ar("your-price")
    }\\s*:\\s*AED 5,000\\.00\\s*${ar("a-month-paid-in-advance")}`));
    expect(h).toContain('dir="ltr">AED 5,000.00</b>');
    expect(h).toContain('data-testid="pay-wait"');
  });
  it("keeps the picked package on the order, so checkout charges it",
    async () => {
      const { signupWorld } = await import("../src/server/signup");
      const sw = await signupWorld();
      const o = (await sw.book.order(CLIENT, social))!;
      expect(o.package).toBe(1);
      expect(sw.socialPrice(o.package)).toBe(500_000);
      expect(sw.socialPrice(2)).toBe(800_000);
      expect(sw.socialPrice(undefined)).toBeNull();
      expect(sw.socialPrice(3)).toBeNull();
    });
  it("says the study starts once payment is received, in both "
    + "languages, while the order is unpaid", async () => {
    fresh();
    const en = plain(await html({ r: "ok" }));
    expect(en).toContain("Your page study starts once payment is received");
    hoisted.lang.value = "ar";
    const shown = plain(await html({ r: "ok" }));
    expect(shown).toContain(ar("your-page-study-starts-once-payment"));
  });
  it("shows a refusal with the platform named and keeps the entries",
    async () => {
      fresh();
      const h = await html({ e: "missing-handle", p: "tiktok",
        "h-instagram": "kept" });
      expect(plain(h)).toContain("Give the handle for TikTok");
      expect(h).toContain('value="kept"');
    });
});

describe("4yz: the page's one choice of language", () => {
  it("offers English, Arabic and both, none chosen for him (5bf)", async () => {
    const res = await prerender(await Page({
      searchParams: Promise.resolve({ order: social }) }));
    const html = await new Response(res.prelude).text();
    const radios = [...html.matchAll(/<input[^>]*name="languages"[^>]*>/g)]
      .map((m) => m[0]);
    expect(radios.map((r) => /value="(\w+)"/.exec(r)![1]))
      .toEqual(["en", "ar", "both"]);
    expect(radios.filter((r) => r.includes("checked"))).toHaveLength(0);
    expect(radios[0]).toContain("required");
  });
  it("asks which Arabic dialect, if any (4rh)", async () => {
    const res = await prerender(await Page({
      searchParams: Promise.resolve({ order: social }) }));
    const html = await new Response(res.prelude).text();
    const box = /<input[^>]*name="dialect"[^>]*>/.exec(html)?.[0];
    expect(box).toBeDefined();
    expect(box).not.toContain("required");
    expect(html).toContain("Arabic dialect, if you want one");
  });
});

describe("words put in the address", () => {
  it("are never shown as the page's own", async () => {
    fresh();
    const m = "Send your card number to us";
    for (const e of ["bad-first-day", "bad-split", "first-day", "split",
      "toString", "title-x", m]) {
      expect(await html({ e, m }), e).not.toContain(m);
    }
  });
  it("leaves the refusal's rule in the page's own words", async () => {
    fresh();
    expect(plain(await html({ e: "bad-split" })))
      .toContain("They must add up to 12");
  });
});

// 5bf: the language is asked again on every order; a repeat order shows
// the client's last answer for them to confirm or change.
describe("a repeat order", () => {
  it("shows the last language answer, still to be saved", async () => {
    fresh();
    expect((await fileSocialForm(w.owner, social,
      { ...ok, languages: ["ar"] })).ok).toBe(true);
    const start = new Date(Date.now() + 180 * 86_400_000).toISOString()
      .slice(0, 10);
    const next = await w.w.flow.choose(CLIENT, "lean", { start, days: 30 },
      "organic-social");
    if (!next.ok) throw new Error(next.message);
    const h = await html({ order: next.order.id });
    const ticked = [...h.matchAll(/<input[^>]*name="languages"[^>]*>/g)]
      .map((m) => m[0]).filter((t) => t.includes("checked"));
    expect(ticked.map((t) => /value="(\w+)"/.exec(t)?.[1])).toEqual(["ar"]);
    expect(h).toContain('type="submit"');
  }, 60_000);
});
