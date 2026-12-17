// The reference captures that failed: cookie banners, pages too heavy
// or too tall, pages that fill in late, and a heavy canvas.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { capture, type CaptureOptions, type Manifest } from "../src";
import { heavyRetry } from "../src/capture";
import { Failed, Refused, lockedBrowser } from "../src/scene";
import { cropPicture, stitchPage } from "../src/stitch";
import { fullPicture, shooter } from "../src/view";
import { site, type Site } from "./kit";

let s: Site;
const dir = () => mkdtempSync(join(tmpdir(), "wc-fix-"));
const get = async (path: string, o: CaptureOptions = {}):
  Promise<Manifest> => {
  const r = await capture(`${s.url}${path}`, { out: dir(),
    allowLocal: true, phoneOnly: true, ignoreRobots: true, ...o });
  if (!r.ok) throw new Error(r.why);
  return r.manifest;
};
const accepted = () => s.seen.filter((x) => x === "GET /accepted").length;

beforeAll(async () => { s = await site(); }, 60000);
afterAll(async () => { await s.close(); });

describe("a cookie banner", () => {
  it("is refused by its necessary-only button, never accepted",
    async () => {
      const m = await get("/banner-necessary");
      const c = m.views[0]!.consent;
      expect(c.dismissedWith).toBe("Only necessary");
      expect(c.buttons).toEqual(["Accept all", "Only necessary"]);
      expect(accepted()).toBe(0);
    }, 60000);
  it("is refused in Portuguese, though it came late", async () => {
    const m = await get("/banner-late");
    expect(m.views[0]!.consent.dismissedWith).toBe("Rejeitar todos");
  }, 60000);
  it("is refused by the platform's own reject button", async () => {
    const m = await get("/banner-cmp");
    expect(m.views[0]!.consent.dismissedWith).toBe("Use no cookies");
    expect(accepted()).toBe(0);
  }, 60000);
  it("is left alone when it offers no refusal, and says so",
    async () => {
      const m = await get("/banner-accept");
      const c = m.views[0]!.consent;
      expect(c).toMatchObject({ seen: true, dismissedWith: null });
      expect(c.buttons).toContain("Manage preferences");
      expect(m.notes.join(" ")).toMatch(/no refusal button/);
      expect(accepted()).toBe(0);
    }, 60000);
});

describe("a page whose load event never comes", () => {
  it("is taken once its content has arrived",
    async () => {
      const m = await get("/hang", { loadSeconds: 6 });
      expect(JSON.stringify(m.views[0]!.sections)).toContain("Hung");
      expect(m.status).toBe(200);
    }, 90000);
});

describe("a bot check", () => {
  it("is reported as the reason and never got round", async () => {
    const r = await capture(`${s.url}/bot`, { out: dir(),
      allowLocal: true, phoneOnly: true, ignoreRobots: true });
    expect(r).toMatchObject({ ok: false, status: "refused" });
    expect((r as { why: string }).why).toMatch(/bot check/);
    expect((r as { why: string }).why).toMatch(/not look for a way round/);
  }, 90000);
  it("is not claimed for an ordinary slow page", async () => {
    const m = await get("/loader");
    expect(m.views[0]!.loaderOnly).toBe(true);
  }, 90000);
});

describe("a page too tall for one picture", () => {
  it("keeps the first 16000px and records the limit", async () => {
    const m = await get("/tall");
    const v = m.views[0]!;
    expect(v.truncated).toBe(true);
    expect(v.pageHeightPx).toBeGreaterThan(16000);
    const h = readFileSync(join(m.out, v.pictures.full)).readUInt32BE(20);
    expect(h).toBe(16000);
    expect(m.notes.join(" ")).toMatch(/first 16000px/);
  }, 90000);
});

describe("a page too heavy to load", () => {
  const heavy = () => new Refused("the page is heavier than a look "
    + "may load");
  const fakeManifest = (out: string) => ({ notes: ["x"], out }) as Manifest;
  it("is tried again once with video and audio left out", async () => {
    const lites: boolean[] = [];
    const out = dir();
    const m = await heavyRetry("u", {}, out, 1, async (_u, o) => {
      lites.push(o.lite === true);
      if (!o.lite) throw heavy();
      return fakeManifest(out); });
    expect(lites).toEqual([false, true]);
    expect(m.notes[0]).toMatch(/3D drawing left out/);
    expect(m.notes[0]).toMatch(/heavier than a look/);
  });
  it("is tried again once after a time-out", async () => {
    const lites: boolean[] = [];
    const out = dir();
    const m = await heavyRetry("u", {}, out, 1, async (_u, o) => {
      lites.push(o.lite === true);
      if (!o.lite) throw new Failed("the capture took longer than 5 s");
      return fakeManifest(out); });
    expect(lites).toEqual([false, true]);
    expect(m.notes[0]).toMatch(/took longer than 5 s/);
  });
  it("is not tried a third time", async () => {
    let n = 0;
    await expect(heavyRetry("u", {}, dir(), 1, async () => {
      n += 1; throw heavy(); })).rejects.toThrow(/heavier/);
    expect(n).toBe(2);
  });
  it("retries nothing else", async () => {
    let n = 0;
    await expect(heavyRetry("u", {}, dir(), 1, async () => {
      n += 1; throw new Refused("behind a sign-in"); })).rejects
      .toThrow(/sign-in/);
    expect(n).toBe(1);
  });
  it("refuses a page over the limit, and says how heavy", async () => {
    const r = await capture(`${s.url}/video`, { out: dir(),
      allowLocal: true, phoneOnly: true, ignoreRobots: true,
      maxBytes: 1e6 });
    expect(r).toMatchObject({ ok: false, status: "refused" });
    expect((r as { why: string }).why).toMatch(/heavier than a look/);
  }, 60000);
  it("is taken whole at 70 MB, over the old 60 MB limit", async () => {
    const m = await get("/huge");
    expect(m.notes.join(" ")).not.toMatch(/heavier|first try/);
    expect(m.views[0]!.ready).toBe(true);
  }, 90000);
  it("leaves video unloaded in the lite run, loads it otherwise",
    async () => {
      const hits = () => s.seen.filter((x) => /big\.mp4/.test(x)).length;
      const before = hits();
      await get("/video", { lite: true });
      expect(hits()).toBe(before);
      await get("/video");
      expect(hits()).toBeGreaterThan(before);
    }, 90000);
});

describe("a page that fills in late", () => {
  it("is waited for a second time, longer, and says so", async () => {
    const m = await get("/slow");
    const v = m.views[0]!;
    expect(v.retriedWait).toBe(true);
    expect(v.ready).toBe(true);
    expect(JSON.stringify(v.sections)).toContain("Slow page");
    expect(m.notes.join(" ")).toMatch(/wait was run again/);
  }, 90000);
  it("does not wait twice for a page that was ready", async () => {
    const m = await get("/");
    expect(m.views[0]!.retriedWait).toBe(false);
  }, 60000);
});

describe("a picture that cannot be drawn in time", () => {
  const fake = (fail: boolean, canvases: number) => {
    const calls: string[] = [];
    const page = { screenshot: async (o: { timeout: number }) => {
      calls.push(`shot ${o.timeout}`);
      if (fail && calls.length === 1) throw new Error(
        "page.screenshot: Timeout 15000ms exceeded.");
      return Buffer.from("ok"); },
    evaluate: async () => { calls.push("hide"); return canvases; } };
    return { calls, page: page as unknown as Page };
  };
  it("hides the canvases once and takes it again", async () => {
    const f = fake(true, 2);
    const sh = shooter(f.page);
    expect((await sh.take({})).toString()).toBe("ok");
    expect(sh.hidden).toBe(2);
    expect(f.calls).toEqual(["shot 15000", "hide", "shot 30000"]);
  });
  it("gives up when there was no canvas to hide", async () => {
    const f = fake(true, 0);
    await expect(shooter(f.page).take({})).rejects.toThrow(/Timeout/);
  });
  it("takes a quick picture at once", async () => {
    const f = fake(false, 3);
    const sh = shooter(f.page);
    await sh.take({});
    expect(sh.hidden).toBe(0);
    expect(f.calls).toEqual(["shot 15000"]);
  });
});

describe("a page too heavy for one full picture", () => {
  const png = (b: Buffer) => ({ w: b.readUInt32BE(16),
    h: b.readUInt32BE(20) });
  it("is taken a screen at a time and joined in order", async () => {
    const l = await lockedBrowser({ allowLocal: true });
    try {
      const ctx = await l.browser.newContext({
        viewport: { width: 300, height: 400 } });
      const page = await ctx.newPage();
      await page.setContent(`<body style="margin:0">${[
        "#f00", "#0f0", "#00f"].map((c) => `<div style="height:1000px;`
        + `background:${c}"></div>`).join("")}</body>`);
      const whole = await stitchPage(l.browser, page, 300, 3000, 400);
      expect(png(whole)).toEqual({ w: 300, h: 3000 });
      const part = async (y: number) => png(await cropPicture(l.browser,
        whole, 300, y, 100));
      expect(await part(2900)).toEqual({ w: 300, h: 100 });
      // The top third is red, the middle green, the bottom blue.
      const px = async (y: number) => page.evaluate(async (a) => {
        const i = new Image(); i.src = a.src; await i.decode();
        const c = document.createElement("canvas"); c.width = 1; c.height = 1;
        const x = c.getContext("2d")!; x.drawImage(i, 0, -a.y);
        return Array.from(x.getImageData(0, 0, 1, 1).data.slice(0, 3));
      }, { src: `data:image/png;base64,${whole.toString("base64")}`, y });
      expect(await px(500)).toEqual([255, 0, 0]);
      expect(await px(1500)).toEqual([0, 255, 0]);
      expect(await px(2900)).toEqual([0, 0, 255]);
    } finally { await l.close(); }
  }, 60000);
});

describe("the full picture", () => {
  const ok = async () => Buffer.from("whole");
  const pieces = async () => Buffer.from("joined");
  const no = async (): Promise<Buffer> => { throw new Error("hung"); };
  it("is taken at once when it comes", async () => {
    expect(await fullPicture(ok, no)).toEqual({ png: Buffer.from("whole"),
      stitched: false });
  });
  it("is joined from pieces when the whole will not come", async () => {
    expect(await fullPicture(no, pieces)).toEqual({
      png: Buffer.from("joined"), stitched: true });
  });
  it("gives the first error when the pieces fail too", async () => {
    const worse = async (): Promise<Buffer> => { throw new Error("worse"); };
    await expect(fullPicture(no, worse)).rejects.toThrow("hung");
  });
});
