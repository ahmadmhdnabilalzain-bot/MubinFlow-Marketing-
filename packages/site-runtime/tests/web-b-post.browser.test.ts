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

let server: Server, url = "", browser: Browser, page: Page;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-post-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8"><body style="margin:0">' +
        '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
  page = await browser.newPage();
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__wb" in window);
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type Wb = { __wb: Record<string, (...a: never[]) => Promise<unknown>> };
const call = <T>(name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as never as Wb).__wb[n as string]!(
    ...(a as never[])), [name, args] as const) as Promise<T>;

describe("the LUT pass on a real GPU", () => {
  it("off: the card is untouched; on: it matches the CPU grade", async () => {
    const off = await call<{ out: number[]; cpu: number[] }>("lutFlat", false);
    const on = await call<{ out: number[]; cpu: number[] }>("lutFlat", true);
    for (const v of off.out) expect(Math.abs(v - 128)).toBeLessThanOrEqual(2);
    on.out.forEach((v, i) => expect(Math.abs(v - on.cpu[i]!))
      .toBeLessThanOrEqual(3));
    expect(on.out[0]).toBeGreaterThan(off.out[0]! + 8);   // warmer
    expect(on.out[2]).toBeLessThan(off.out[2]! - 15);
    proof["lut"] = { off: off.out, on: on.out, cpuReference: on.cpu };
  });
});

describe("the dither pass on a real GPU, measured on a ramp", () => {
  type R = { kind: string | null; report: { edges: number;
    plateau: number; maxError: number } };
  it("off bands; ordered and blue noise remove the steps", async () => {
    const plain = await call<R>("ramp", false, false);
    const blue = await call<R>("ramp", false, true);
    const ord = await call<R>("ramp", true, true);
    expect(blue.kind).toBe("blue");
    expect(ord.kind).toBe("ordered");
    expect(plain.report.edges).toBeGreaterThan(40);
    for (const d of [blue, ord]) {
      expect(d.report.edges).toBe(0);
      expect(d.report.plateau).toBeLessThan(plain.report.plateau / 4);
      expect(d.report.maxError).toBeLessThan(0.45);
    }
    proof["dither"] = { off: plain.report, blue: blue.report,
      ordered: ord.report };
  });
});

describe("the mirror floor on a real GPU", () => {
  type C = { n: number; x: number; y: number };
  type M = { floorY: number; renders: number;
    real: { top: C; bot: C }; refl: { top: C; bot: C } };
  it("off shows no reflection; on shows the scene upside down", async () => {
    const off = await call<M>("mirror", false);
    const on = await call<M>("mirror", true);
    expect(off.refl.top.n).toBe(0);
    expect(on.refl.top.n).toBeGreaterThan(200);
    expect(on.refl.bot.n).toBeGreaterThan(200);
    // same column as the real object, below the floor line
    expect(Math.abs(on.refl.top.x - on.real.top.x)).toBeLessThan(6);
    expect(on.refl.top.y).toBeGreaterThan(on.floorY);
    // real: orange above cyan; mirrored: cyan above orange
    expect(on.real.top.y).toBeLessThan(on.real.bot.y);
    expect(on.refl.bot.y).toBeLessThan(on.refl.top.y);
    proof["mirror"] = { off, on };
  });
});

describe("the passes compose without a second render of the scene", () => {
  const base = { bloom: true, dof: true };
  it("LUT and dither add no scene render to bloom and depth of field",
    async () => {
      const a = await call<number>("renders", base, {});
      const b = await call<number>("renders", { ...base, lut: true,
        dither: true }, { lut: true, dither: true });
      expect(a).toBeGreaterThan(0);
      expect(b).toBe(a);
      proof["renders"] = { bloomDof: a, withLutDither: b };
    });
  it("the mirror adds exactly one, only while it is on", async () => {
    const full = { ...base, lut: true, dither: true, reflect: true };
    const a = await call<number>("renders", full, { reflect: false });
    const b = await call<number>("renders", full, { reflect: true,
      lut: true, dither: true });
    const c = await call<number>("renders", base, {});
    expect(a).toBe(c);
    expect(b).toBe(c + 1);
    proof["renders"] = { ...(proof["renders"] as object), mirrorOff: a,
      mirrorOn: b };
  });
});

describe("the mirror and dispose, as a page uses them", () => {
  it("the mirror target is sized when built, before any setSize",
    async () => {
      const r = await call<{ width: number; want: number }>("mirrorSize",
        false);
      expect(r.width).toBe(r.want);
    });
  it("dispose gives back every texture and shader program", async () => {
    const r = await call<{ during: number; left: number;
      progs: string[] }>("leak");
    expect(r.during).toBeGreaterThan(5);
    expect(r.left).toBe(0);
    expect(r.progs).toEqual([]);
  });
});

describe("pictures for the record", () => {
  it("draws each pass on and off and files a picture of each", async () => {
    const all = { bloom: true, dof: true, lut: true, dither: true,
      reflect: true };
    const shots: Record<string, [object, object]> = {
      "all-off": [all, {}],
      "lut-only": [all, { lut: true }],
      "dither-only": [all, { dither: true }],
      "reflect-only": [all, { reflect: true }],
      "all-on": [all, { lut: true, dither: true, reflect: true }],
    };
    for (const [name, [want, on]] of Object.entries(shots)) {
      const png = await call<string>("png", want, on);
      expect(png.length).toBeGreaterThan(5000);
      if (PROOF) {
        mkdirSync(PROOF, { recursive: true });
        writeFileSync(join(PROOF, `${name}.png`),
          Buffer.from(png.split(",")[1]!, "base64"));
      }
    }
  });
});
