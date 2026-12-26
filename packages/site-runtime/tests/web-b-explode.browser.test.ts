import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";
import { makeExplodeGlb } from "../scripts/make-explode-glb";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};

let server: Server, url = "", browser: Browser;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-explode-entry.ts",
      import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  const burner = makeExplodeGlb(), plain = makeExplodeGlb({ withParts: false });
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    const glb = (b: Buffer) => res.writeHead(200, {
      "content-type": "model/gltf-binary", "content-length": b.length })
      .end(req.method === "HEAD" ? undefined : b);
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path === "/burner.glb") glb(burner);
    else if (path === "/plain.glb") glb(plain);
    else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8">' +
        '<script type="module" src="/main.js"></script>');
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

async function open(query = "") {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__wc" in window);
  return page;
}
type Pg = Awaited<ReturnType<typeof open>>;
type Wc = { __wc: Record<string, (...a: never[]) => unknown> };
const wc = <T>(page: Pg, n: string, ...a: unknown[]) =>
  page.evaluate(([name, args]) =>
    (window as never as Wc).__wc[name as string]!(...(args as never[])),
  [n, a] as const) as Promise<T>;
const SPAN = 4 * 600 - 600;                      // section less one view

async function stopAt(page: Pg, p: number, name?: string) {
  await page.evaluate((y) => scrollTo(0, y), p * SPAN);
  await page.waitForFunction((want) => {
    const s = (window as never as Wc).__wc["state"]!() as
      { progress: string };
    return Math.abs(Number(s.progress) - want) < 0.002;
  }, p);
  await page.evaluate(() => new Promise((r) =>
    requestAnimationFrame(() => requestAnimationFrame(r))));
  // the picture is read once it has stopped changing
  let png = await page.screenshot({ type: "png" });
  for (let i = 0; i < 20; i++) {
    const next = await page.screenshot({ type: "png" });
    const same = next.equals(png);
    png = next;
    if (same) break;
  }
  if (PROOF && name) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, name), png);
  }
  return wc<{ index: number; ink: number; height: number }>(page, "keep",
    png.toString("base64"));
}

describe("an exploded view opens and closes on scroll", () => {
  it("shows five different frames; the stack grows tall then returns",
    async () => {
      const page = await open();
      const r = await wc<{ form: string }>(page, "ready");
      expect(r.form).toBe("full");
      await page.waitForFunction(() => ((window as never as Wc).__wc[
        "state"]!() as { frames: number }).frames > 3);
      expect(await wc<{ progress: string }>(page, "state"))
        .toMatchObject({ progress: "0.000" });   // nothing moved on load
      const seen: { stop: number; ink: number; height: number }[] = [];
      for (const p of [0, 0.25, 0.5, 0.75, 1]) {
        const k = await stopAt(page, p, `stop-${p * 100}.png`);
        seen.push({ stop: p, ink: k.ink, height: k.height });
        expect(k.ink).toBeGreaterThan(2000);
      }
      for (let i = 1; i < 5; i++) {      // it only ever opens wider
        expect(seen[i]!.height).toBeGreaterThan(seen[i - 1]!.height);
      }
      expect(seen[4]!.height).toBeGreaterThan(seen[0]!.height * 1.3);
      const diffs: Record<string, number> = {};
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
        diffs[`${i}-${j}`] = await wc<number>(page, "differ", i, j);
        expect(diffs[`${i}-${j}`]).toBeGreaterThan(500);
      }
      // and it closes again: back to the first stop, the first frame
      const back = await stopAt(page, 0);
      expect(await wc<number>(page, "differ", 0, back.index)).toBe(0);
      proof["scroll"] = { viewport: "800x600", stops: seen, diffs,
        backToZeroDiffering: 0 };
      await page.close();
    });

  it("labels fade in as their part leaves, one box per part", async () => {
    const page = await open();
    await wc(page, "ready");
    await stopAt(page, 0);
    const shut = await wc<{ opacity: number }[]>(page, "labels");
    expect(shut.length).toBe(4);
    expect(shut.every((l) => l.opacity === 0)).toBe(true);
    await stopAt(page, 1);
    const open1 = await wc<{ part: string; text: string; opacity: number }[]>(
      page, "labels");
    expect(open1.every((l) => l.opacity > 0.99)).toBe(true);
    expect(open1.map((l) => l.text).sort()).toEqual(
      ["Base", "Bowl", "Grate", "Lid"]);
    proof["labels"] = open1;
    await page.close();
  });

  it("the outline layer switches on and off and changes the picture",
    async () => {
      const page = await open();
      await wc(page, "ready");
      const a = await stopAt(page, 0.5, "outline-off.png");
      expect(await wc<boolean>(page, "outline", true)).toBe(true);
      await page.waitForFunction(() => ((window as never as Wc).__wc[
        "state"]!() as { outline: string }).outline === "true");
      const b = await stopAt(page, 0.5, "outline-on.png");
      const on = await wc<number>(page, "differ", a.index, b.index);
      expect(on).toBeGreaterThan(300);
      expect(await wc<boolean>(page, "outline", false)).toBe(false);
      await page.waitForFunction(() => ((window as never as Wc).__wc[
        "state"]!() as { outline: string }).outline === "false");
      const c = await stopAt(page, 0.5);
      expect(await wc<number>(page, "differ", a.index, c.index)).toBe(0);
      proof["outline"] = { offVsOnPixels: on, offAgainstOff: 0 };
      await page.close();
    });
});

describe("right-to-left mirrors the labels", () => {
  it("English labels stand on the right, Arabic on the left", async () => {
    const en = await open();
    await wc(en, "ready");
    await stopAt(en, 1);
    const e = await wc<{ right: number; dir: string; lang: string }[]>(
      en, "labels");
    expect(e.every((l) => l.right > 700 && l.dir === "ltr" && l.lang === "en"))
      .toBe(true);
    await en.close();
    const ar = await open("rtl=1");
    await wc(ar, "ready");
    await stopAt(ar, 1, "stop-100-rtl.png");
    const a = await wc<{ text: string; left: number; dir: string;
      lang: string }[]>(ar, "labels");
    expect(a.every((l) => l.left < 100 && l.dir === "rtl" && l.lang === "ar"))
      .toBe(true);
    expect(a.map((l) => l.text).sort()).toEqual(
      ["الشبك", "الغطاء", "القاعدة", "الوعاء"].sort());
    expect(await wc<string>(ar, "layer")).toBe("rtl");
    proof["rtl"] = { en: e, ar: a };
    await ar.close();
  });
});

describe("what it will not do", () => {
  it("reduced motion rests closed while scrolling, labels stay up",
    async () => {
      const page = await open("rm=1");
      const r = await wc<{ form: string }>(page, "ready");
      expect(r.form).toBe("still");
      await page.evaluate(() => scrollTo(0, 1500));
      await page.waitForTimeout(300);
      expect((await wc<{ progress: string }>(page, "state")).progress)
        .toBe("0.000");
      const l = await wc<{ opacity: number }[]>(page, "labels");
      expect(l.length).toBe(4);
      expect(l.every((x) => x.opacity === 1)).toBe(true);
      await page.close();
    });

  it("a model with no named parts falls back with the reason",
    async () => {
      const page = await open("glb=/plain.glb");
      const r = await wc<{ form: string; reason: string }>(page, "ready");
      expect(r.form).toBe("static");
      expect(r.reason).toMatch(/no parts named part_\*/);
      proof["refused"] = r.reason;
      await page.close();
    });
});
