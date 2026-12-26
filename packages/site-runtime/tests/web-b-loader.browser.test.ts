import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, CDPSession, Page } from "playwright-core";
import { launch } from "./serve";
import type { LoaderResult } from "../src/web-b/loader";
import { clientGroupShown, clientLine }
  from "../../../org/client-arabic/lines";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const SIZES: Record<string, number> = { "/m/a.bin": 600000,
  "/m/b.bin": 900000, "/m/c.bin": 900000 };

let server: Server, url = "", browser: Browser, js = "";
const served = { bytes: 0 };

function page(req: string): string {
  const ar = /lang=ar/.test(req);
  return `<!doctype html><html lang="${ar ? "ar" : "en"}" dir="${ar ?
    "rtl" : "ltr"}"><meta charset="utf-8"><body style="margin:0">` +
    `<h1 id="hero" style="font:700 72px system-ui;margin:80px 24px">${ar ?
      "عقارات دبي الفاخرة" : "Dubai Marina residences"}</h1>` +
    '<script type="module" src="/main.js"></script>';
}
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-loader-entry.ts", import.meta.url)
      .pathname], bundle: true, format: "esm", write: false,
    target: "es2022", platform: "browser", logLevel: "error",
  });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (SIZES[path]) {
      const n = SIZES[path]!;
      res.writeHead(200, { "content-type": "application/octet-stream",
        "content-length": n });
      let sent = 0;
      const pump = () => {
        while (sent < n) {
          const k = Math.min(16384, n - sent); sent += k; served.bytes += k;
          if (!res.write(Buffer.alloc(k, 7))) { res.once("drain", pump);
            return; }
        }
        res.end();
      };
      pump();
    } else {
      res.writeHead(200, { "content-type": "text/html" })
        .end(page(req.url ?? ""));
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

async function open(query: string, kbps: number, opts: {
  reduced?: boolean; phone?: boolean } = {}): Promise<Page> {
  const ctx = await browser.newContext({
    viewport: opts.phone ? { width: 390, height: 780 } :
      { width: 1280, height: 800 },
    ...(opts.phone ? { hasTouch: true, isMobile: true } : {}),
    ...(opts.reduced ? { reducedMotion: "reduce" as const } : {}),
  });
  const p = await ctx.newPage();
  const cdp: CDPSession = await ctx.newCDPSession(p);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false,
    latency: 40, downloadThroughput: kbps * 1024, uploadThroughput: -1 });
  p.on("pageerror", (e) => { throw e; });
  await p.goto(`${url}/?${query}`);
  await p.waitForFunction(() => "__ready" in window);
  return p;
}
const result = async (p: Page, ms = 20000): Promise<LoaderResult> => {
  await p.waitForFunction(() => "__res" in window, undefined,
    { timeout: ms });
  return p.evaluate(() => (window as never as { __res: LoaderResult }).__res);
};
const thin = (r: LoaderResult) => {
  const step = Math.max(1, Math.floor(r.samples.length / 12));
  return r.samples.filter((_, i) => i % step === 0 ||
    i === r.samples.length - 1).map((s) => [s.t, s.loaded, s.share]);
};

describe("a throttled load, 600 KB per second", () => {
  it("progress is the byte share and ends complete before the cap",
    async () => {
      const p = await open("", 600);
      if (PROOF) mkdirSync(PROOF, { recursive: true });
      await p.waitForTimeout(1200);
      if (PROOF) await p.screenshot({ path: join(PROOF, "strip-en.png") });
      const r = await result(p);
      proof["throttled-600"] = { reason: r.reason, elapsedMs: r.elapsedMs,
        loaded: r.loaded, total: r.total, samples: thin(r) };
      expect(r.reason).toBe("complete");
      expect(r.elapsedMs).toBeLessThan(6000);
      expect(r.elapsedMs).toBeGreaterThan(2000);     // really took time
      expect(r.total).toBe(2400000);
      expect(r.loaded).toBe(r.total);
      const shares = r.samples.map((s) => s.share);
      expect(shares).toEqual([...shares].sort((a, b) => a - b));
      // Every sample is bytes over bytes, nothing else.
      for (const s of r.samples) {
        expect(s.share).toBeCloseTo(Math.min(1, s.loaded / s.total), 5);
      }
      expect(shares.filter((s) => s > 0 && s < 1).length).toBeGreaterThan(5);
      await settle(p);
      expect(await p.locator(".mf-loader").count()).toBe(0);  // gone
      expect(await p.evaluate(() => document.documentElement.dataset[
        "loader"])).toBe("complete");
      await p.context().close();
    });
});

async function settle(p: Page) { await p.waitForTimeout(400); }

describe("the cap and the skip, on a slow line", () => {
  it("250 KB per second: the page opens at six seconds, not at one",
    async () => {
      const p = await open("", 250);
      const t0 = Date.now();
      // While it waits the headline is under the pointer, not the strip.
      const top = await p.evaluate(() => {
        const h = document.getElementById("hero")!.getBoundingClientRect();
        return document.elementFromPoint(h.left + 20, h.top + 20)!.id;
      });
      const r = await result(p);
      proof["throttled-250"] = { reason: r.reason, elapsedMs: r.elapsedMs,
        share: r.share, wallMs: Date.now() - t0, samples: thin(r) };
      expect(top).toBe("hero");
      expect(r.reason).toBe("capped");
      expect(r.elapsedMs).toBeGreaterThanOrEqual(5900);
      expect(r.elapsedMs).toBeLessThan(6600);
      expect(r.share).toBeGreaterThan(0.2);
      expect(r.share).toBeLessThan(0.95);
      await settle(p);
      expect(await p.locator(".mf-loader").count()).toBe(0);
      await p.context().close();
    });
  it("the skip button opens the page at once", async () => {
    const p = await open("", 250);
    await p.waitForTimeout(800);
    await p.locator(".mf-loader__skip").click();
    const r = await result(p, 3000);
    proof["skip"] = { reason: r.reason, elapsedMs: r.elapsedMs,
      share: r.share };
    expect(r.reason).toBe("skipped");
    expect(r.elapsedMs).toBeLessThan(2500);
    await settle(p);
    expect(await p.locator(".mf-loader").count()).toBe(0);
    await p.context().close();
  });
});

describe("Arabic, reduced motion, phone and repeat visits", () => {
  it("Arabic mirrors: bar fills from the right, Arabic words", async () => {
    const p = await open("lang=ar", 300);
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const el = document.querySelector(".mf-loader") as HTMLElement;
      const fill = el.querySelector(".mf-loader__fill") as HTMLElement;
      const track = el.querySelector(".mf-loader__track")!
        .getBoundingClientRect();
      const f = fill.getBoundingClientRect();
      return { dir: el.dir, origin: fill.style.transformOrigin,
        skip: el.querySelector("button")!.textContent,
        label: el.getAttribute("aria-label"),
        rightGap: Math.round(track.right - f.right),
        leftGap: Math.round(f.left - track.left),
        skipLeft: el.querySelector("button")!.getBoundingClientRect().left,
        pctLeft: el.querySelector(".mf-loader__pct")!
          .getBoundingClientRect().left };
    });
    proof["arabic"] = m;
    if (PROOF) await p.screenshot({ path: join(PROOF, "strip-ar.png") });
    // lang and dir follow the gate: Arabic words mirror, English do not
    expect(m.skip).toBe(clientLine("site-words.loader-skip").ar);
    expect(m.label).toBe(clientLine("site-words.loader-busy").ar);
    if (clientGroupShown("site-words.loader-busy")) {
      expect(m.dir).toBe("rtl");
      expect(m.origin).toMatch(/^right/);
      expect(m.rightGap).toBe(0);               // anchored at the right
      expect(m.leftGap).toBeGreaterThan(0);     // still filling leftward
      expect(m.skipLeft).toBeLessThan(m.pctLeft); // button at the far end
    } else {
      expect(m.dir).toBe("ltr");
      expect(m.origin).toMatch(/^left/);
    }
    await p.context().close();
  });
  it("reduced motion: a plain bar with no transition", async () => {
    const p = await open("", 400, { reduced: true });
    await p.waitForTimeout(1000);
    const m = await p.evaluate(() => {
      const el = document.querySelector(".mf-loader") as HTMLElement;
      const fill = el.querySelector(".mf-loader__fill") as HTMLElement;
      return { form: (window as never as { __form: string }).__form,
        transition: getComputedStyle(fill).transitionDuration,
        now: el.getAttribute("aria-valuenow") };
    });
    proof["reduced"] = m;
    expect(m.form).toBe("still");
    expect(m.transition).toBe("0s");
    expect(Number(m.now)).toBeGreaterThan(0);
    await p.context().close();
  });
  it("a phone gets the small form", async () => {
    const p = await open("", 400, { phone: true });
    await p.waitForTimeout(600);
    expect(await p.evaluate(() => (window as never as { __form: string })
      .__form)).toBe("phone");
    expect(await p.locator(".mf-loader[data-form=phone]").count()).toBe(1);
    await p.context().close();
  });
  it("a visit already seen shows nothing and fetches nothing", async () => {
    served.bytes = 0;
    const p = await open("seen=1", 600);
    await p.waitForTimeout(800);
    expect(await p.evaluate(() => (window as never as { __form: string })
      .__form)).toBe("off");
    expect(await p.locator(".mf-loader").count()).toBe(0);
    expect(served.bytes).toBe(0);
    await p.context().close();
  });
});

describe("the largest paint is unharmed", () => {
  it("same element, and no later with the loader than without",
    async () => {
      const lcp = async (q: string) => {
        const p = await open(q, 600);
        await p.waitForTimeout(1500);
        const v = await p.evaluate(() => {
          const w = window as never as { __spent: object;
            __lcp: { time: number; el: string } };
          return { ...w.__lcp, script: w.__spent };
        });
        await p.context().close();
        return v;
      };
      const base: { time: number; el: string }[] = [];
      const withL: { time: number; el: string }[] = [];
      for (let i = 0; i < 3; i++) {
        base.push(await lcp("mount=0")); withL.push(await lcp(""));
      }
      const med = (a: { time: number }[]) =>
        a.map((x) => x.time).sort((x, y) => x - y)[1]!;
      proof["lcp"] = { without: base, with: withL,
        medianWithout: med(base), medianWith: med(withL) };
      for (const v of [...base, ...withL]) expect(v.el).toBe("hero");
      expect(med(withL), JSON.stringify(proof["lcp"]))
        .toBeLessThanOrEqual(med(base) + 100);
      expect(med(withL)).toBeLessThan(2500);
    });
});
