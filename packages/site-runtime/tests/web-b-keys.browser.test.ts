import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
const IDS = ["head", "card", "note", "bar", "badge"];
// The stop values the entry page asks for: opacity at 0, show, hold,
// out for each element (null where the element has no stop there).
const PAGE = `<!doctype html><html lang="en"><meta charset="utf-8">
<style>body{margin:0;font:600 28px system-ui;background:#f6f1e7;color:#1b2a3a}
#sec{height:400vh;position:relative}
#stage{position:sticky;top:0;height:100vh;overflow:hidden}
#stage>*{position:absolute;left:8%}
#head{top:12%;font-size:56px}#card{top:30%;width:420px;height:150px;
background:#1b6f6a;border-radius:12px}#note{top:62%}
#bar{top:80%;width:60%;height:14px;background:#b8860b;
transform-origin:left}#badge{top:12%;left:72%;padding:12px 20px;
background:#7a1f2b;color:#fff;border-radius:99px}</style>
<div style="height:60vh">Palm Jumeirah launch</div>
<section id="sec"><div id="stage"><h1 id="head">Palm Jumeirah villas</h1>
<div id="card"></div><p id="note">Handover in Q4</p><div id="bar"></div>
<span id="badge">Sold 80 per cent</span></div></section>
<div style="height:60vh">After</div>
<script type="module" src="/main.js"></script>`;

let server: Server, url = "", browser: Browser, js = "";
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-keys-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else res.writeHead(200, { "content-type": "text/html" }).end(PAGE);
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

async function open(query = "", reduce = false): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: 1000,
    height: 700 }, reducedMotion: reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__keys" in window);
  return page;
}
// Scroll to a fraction of the section's pinned run and let it settle.
async function go(page: Page, f: number): Promise<void> {
  await page.evaluate((k) => {
    const s = document.getElementById("sec")!;
    scrollTo(0, s.getBoundingClientRect().top + scrollY +
      (s.offsetHeight - innerHeight) * k);
  }, f);
  await page.waitForTimeout(250);
}
interface Read { opacity: number; ty: number; sx: number; sy: number }
const read = (page: Page): Promise<Record<string, Read>> =>
  page.evaluate((ids) => Object.fromEntries(ids.map((id) => {
    const cs = getComputedStyle(document.getElementById(id)!);
    const m = new DOMMatrixReadOnly(cs.transform);
    return [id, { opacity: +(+cs.opacity).toFixed(3), ty: +m.m42.toFixed(1),
      sx: +m.a.toFixed(3), sy: +m.d.toFixed(3) }];
  })), IDS);
const info = (page: Page) => page.evaluate(() => {
  const k = (window as never as { __keys: { keys: { mode: string;
    form: string; tracks: number; reason?: string } } }).__keys.keys;
  return { mode: k.mode, form: k.form, tracks: k.tracks, reason: k.reason };
});

const STOPS = [0, 0.25, 0.6, 0.9, 1];
const FRAMES = [0, 0.25, 0.6, 0.75, 1];

describe("five elements on one timeline", () => {
  it("native: all five read the same named timeline", async () => {
    const page = await open("force=native");
    expect(await info(page)).toMatchObject({ mode: "native", tracks: 5 });
    const names = await page.evaluate((ids) => ids.map((id) => {
      const cs = getComputedStyle(document.getElementById(id)!);
      return [cs.animationTimeline, cs.animationName];
    }), IDS);
    expect(new Set(names.map((n) => n[0])).size).toBe(1);
    expect(names[0]![0]).toMatch(/^--keys-/);
    expect(new Set(names.map((n) => n[1])).size).toBe(5);
    await page.close();
  });
  it("native holds each element's stop values at the anchors", async () => {
    const page = await open("force=native");
    const seen: Record<string, Record<string, Read>> = {};
    for (const f of STOPS) { await go(page, f); seen[f] = await read(page); }
    // Anchors in 0, show .25, hold .6, out .9; the section ends at 1.
    expect(seen["0"]!["head"]).toMatchObject({ opacity: 0, ty: 60 });
    expect(seen["0.25"]!["head"]).toMatchObject({ opacity: 1, ty: 0 });
    expect(seen["0.6"]!["head"]).toMatchObject({ opacity: 1, ty: 0 });
    expect(seen["0.9"]!["head"]).toMatchObject({ opacity: 0, ty: -60 });
    expect(seen["0.25"]!["card"]!.sx).toBeCloseTo(1, 2);
    expect(seen["0"]!["card"]!.sx).toBeCloseTo(0.8, 2);
    expect(seen["0.9"]!["card"]!.opacity).toBeCloseTo(0.3, 2);
    expect(seen["0.6"]!["note"]!.opacity).toBe(1);
    expect(seen["0"]!["note"]!.opacity).toBe(0);     // held before show
    expect(seen["0.6"]!["bar"]!.sx).toBeCloseTo(0.6, 2);
    expect(seen["0.9"]!["bar"]!.sx).toBeCloseTo(1, 2);
    expect(seen["0.6"]!["badge"]!.opacity).toBe(0);
    expect(seen["0.9"]!["badge"]!.opacity).toBeCloseTo(1, 2);
    proof["native"] = seen;
    await page.close();
  });
  it("holds the ends: nothing moves after the last anchor", async () => {
    for (const force of ["native", "motion"]) {
      const page = await open(`force=${force}`);
      await go(page, 0.9); const a = await read(page);
      await go(page, 1); const b = await read(page);
      expect(b, force).toEqual(a);
      await go(page, 0); const c = await read(page);
      await go(page, 0.1); const d = await read(page);
      // note and badge have no stop before 0.25 / hold: they are held.
      expect(d["note"], force).toEqual(c["note"]);
      expect(c["note"]!.opacity, force).toBe(0);
      await page.close();
    }
  });
  it("motion gives the same values as native at the same stops",
    async () => {
      const nat = await open("force=native");
      const mot = await open("force=motion");
      expect(await info(mot)).toMatchObject({ mode: "motion", tracks: 5 });
      const worst: number[] = [];
      for (const f of [...STOPS, 0.1, 0.4, 0.75]) {
        await go(nat, f); await go(mot, f);
        const [a, b] = [await read(nat), await read(mot)];
        for (const id of IDS) {
          for (const k of ["opacity", "ty", "sx", "sy"] as const) {
            const d = Math.abs(a[id]![k] - b[id]![k]);
            worst.push(k === "ty" ? d / 100 : d);
            expect(d, `${id} ${k} at ${f}`).toBeLessThan(
              k === "ty" ? 3 : 0.05);
          }
        }
      }
      proof["worstNativeVsMotion"] = +Math.max(...worst).toFixed(4);
      await nat.close(); await mot.close();
    });
});

describe("rules and floors", () => {
  it("a track of two stops is refused and nothing is touched",
    async () => {
      const page = await open("force=native&bad=1");
      const i = await info(page);
      expect(i.mode).toBe("refused");
      expect(i.reason).toBe("track 2 has 2 stops, needs 3 or more");
      expect(i.tracks).toBe(0);
      const styles = await page.evaluate((ids) => ids.map((id) =>
        document.getElementById(id)!.getAttribute("style")), IDS);
      expect(styles.every((s) => s === null)).toBe(true);
      proof["refused"] = i.reason;
      await page.close();
    });
  it("reduced motion shows the last stop, whatever the scroll",
    async () => {
      const page = await open("", true);
      expect(await info(page)).toMatchObject({ mode: "still",
        form: "still", tracks: 5 });
      await go(page, 0);
      const top = await read(page);
      await go(page, 0.5);
      const mid = await read(page);
      expect(mid).toEqual(top);                  // nothing moves
      expect(top["head"]).toMatchObject({ opacity: 0, ty: -60 });
      expect(top["card"]!.opacity).toBeCloseTo(0.3, 2);
      expect(top["bar"]!.sx).toBeCloseTo(1, 2);
      expect(top["badge"]).toMatchObject({ opacity: 1 });
      expect(await page.evaluate(() =>
        document.getAnimations().length)).toBe(0);
      proof["still"] = top;
      await page.close();
    });
  it("dispose returns every element to its own style", async () => {
    const page = await open("force=native");
    await page.evaluate(() => (window as never as { __keys: { keys: {
      dispose: () => void } } }).__keys.keys.dispose());
    const styles = await page.evaluate((ids) => ids.map((id) =>
      document.getElementById(id)!.getAttribute("style") ?? ""), IDS);
    expect(styles.join("")).toBe("");
    expect(await page.evaluate(() =>
      document.getAnimations().length)).toBe(0);
    await page.close();
  });
});

describe("live frames", () => {
  for (const force of ["native", "motion"] as const) {
    it(`${force}: five stops give five different frames`, async () => {
      const page = await open(`force=${force}`);
      const shots: string[] = [];
      for (const f of FRAMES) {
        await go(page, f);
        const png = await page.screenshot({ type: "png" });
        shots.push(png.toString("base64"));
        if (PROOF) {
          mkdirSync(PROOF, { recursive: true });
          writeFileSync(join(PROOF, `${force}-${Math.round(f * 100)}.png`),
            png);
        }
      }
      const diffs: Record<string, number> = {};
      for (let i = 0; i < shots.length; i++) {
        for (let j = i + 1; j < shots.length; j++) {
          const n = await page.evaluate(([a, b]) => (window as never as {
            __keys: { differ: (x: string, y: string) => Promise<number> } })
            .__keys.differ(a!, b!), [shots[i]!, shots[j]!]);
          diffs[`${i}-${j}`] = n;
          expect(n, `${force} ${i} v ${j}`).toBeGreaterThan(200);
        }
      }
      proof[`frames-${force}`] = diffs;
      await page.close();
    });
  }
});
