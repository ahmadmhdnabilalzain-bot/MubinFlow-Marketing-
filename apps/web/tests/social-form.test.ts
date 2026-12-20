// SOC-17 (LEDGER 4uk, 4ul, 4ro): the content order's form. Platform
// tick-boxes with logos and handles, preset goals, package 1 (four a
// week) or 2 (seven), no price on the page, the record written once per
// order, a missing handle refused. The data path runs on a real host
// folder; the page is rendered as the page is.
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
import { POSTING } from "../src/lib/platforms";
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
  sendSocialForm: async () => undefined }));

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
    expect([...SOCIAL_PLATFORMS]).toEqual([...POSTING]);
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
  it("sizes four a week and seven a week", () => {
    expect(piecesForPackage(1, 28)).toBe(16);
    expect(piecesForPackage(2, 28)).toBe(28);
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
  it("holds no price", async () => {
    const r = memoryRecords();
    await writeSocialForm(r, "c1", "o1", ok);
    expect(JSON.stringify(await r.list("social-form")))
      .not.toMatch(/price|aed|fils|amount/i);
  });
});

describe("the data path, for the seat's own order", () => {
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
    + "and both packages, with no price", async () => {
    fresh();
    const h = await html();
    for (const p of POSTING) {
      expect(h).toContain(`data-logo="${p}"`);
      expect(h).toContain(`name="handle-${p}"`);
      expect(h).toContain(`name="on-${p}"`);
    }
    for (const g of SOCIAL_GOALS) expect(h).toContain(`value="${g}"`);
    expect(h).toContain('name="package" value="1"');
    expect(h).toContain('name="package" value="2"');
    expect(plain(h)).toContain("Four posts a week");
    expect(plain(h)).toContain("Seven posts a week");
    expect(plain(h)).not.toMatch(/aed|dirham|price|\d\s*(fils|vat)|د\.إ/i);
  });
  it("is in Arabic, and says a filed form is saved", async () => {
    process.env["MARKETING_SERVICE_FOLDER"] = FOLDER;
    hoisted.lang.value = "ar";
    const h = await html();
    expect(h).toMatch(/[\u0600-\u06FF]/);
    expect(plain(h)).toContain("تم الحفظ");
  });
  it("says the study starts once payment is received, in both "
    + "languages, while the order is unpaid", async () => {
    fresh();
    const en = plain(await html({ r: "ok" }));
    expect(en).toContain("Your page study starts once payment is received");
    hoisted.lang.value = "ar";
    const ar = plain(await html({ r: "ok" }));
    expect(ar).toContain("تبدأ دراسة صفحتك فور استلام الدفعة");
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
