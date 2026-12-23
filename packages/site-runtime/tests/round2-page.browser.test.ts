// Effects on a real page: they follow their box when it changes size,
// rest off screen, and hear a reduced-motion setting turned on late.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";

let server: Server, browser: Browser, page: Page;
const errors: string[] = [];
const PNG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' " +
  "width='64' height='64'%3E%3Crect width='64' height='64' " +
  "fill='%23c33'/%3E%3C/svg%3E";

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./round2-page-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error", outdir: "out", splitting: true,
  });
  const files = new Map(out.outputFiles.map((f) =>
    [f.path.slice(f.path.indexOf("/out/") + 4), f.text]));
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    if (path.endsWith(".webm")) return; // never answers: still loading
    const js = files.get(path);
    res.writeHead(200, { "content-type": js ? "text/javascript" :
      "text/html" }).end(js ?? '<!doctype html><meta charset="utf-8">' +
      '<body style="margin:0;min-height:3000px">' +
      '<script type="module" src="/round2-page-entry.js"></script>');
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on("pageerror", (e) => errors.push(e.message));
  const port = (server.address() as { port: number }).port;
  await page.goto(`http://127.0.0.1:${port}`);
  await page.waitForFunction(() => "r2" in window);
});
afterAll(async () => {
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
});

const run = <T>(code: string): Promise<T> =>
  page.evaluate(`(async () => { const r = window.r2;
    const wait = (ms = 120) => new Promise((ok) => setTimeout(ok, ms));
    const ptr = (el, type, x = 60, y = 60) => el.dispatchEvent(
      new PointerEvent(type, { bubbles: true, clientX: x, clientY: y,
        pointerType: "mouse" }));
    ${code} })()`) as Promise<T>;
const motion = (reducedMotion: "reduce" | "no-preference") =>
  page.emulateMedia({ reducedMotion });

describe("a box that changes size", () => {
  it("retro background: the canvas follows, live and still", async () => {
    const got = await run<number[]>(`const out = [];
      for (const still of [false, true]) {
        const el = r.box();
        const m = r.mountBgRetro(el, { ...r.env, reducedMotion: still },
          { kind: "crt" });
        await wait();
        const before = m.canvas.width / m.canvas.height;
        el.style.width = "200px"; el.style.height = "400px";
        await wait(400);
        out.push(before, m.canvas.width / m.canvas.height);
        m.dispose();
      }
      return out;`);
    for (const i of [0, 2]) {
      expect(got[i]!).toBeCloseTo(400 / 240, 1);
      expect(got[i + 1]!).toBeCloseTo(0.5, 1);
    }
  });

  it("electric: the backing store follows the canvas box", async () => {
    const got = await run<unknown[]>(`const el = r.box(
        '<canvas style="width:100%;height:100%;display:block"></canvas>');
      const c = el.firstChild;
      const e = r.mountElectric(c, { kind: "border" },
        { reducedMotion: true, saveData: false });
      el.style.width = "200px"; await wait();
      const lit = c.getContext("2d")
        .getImageData(0, 0, c.width, c.height).data.some((v) => v > 0);
      e.stop();
      return [c.width, c.height, lit];`);
    expect(got).toEqual([200, 240, true]);
  });

  it("electric: a canvas with no CSS size does not grow", async () => {
    const got = await run<number>(`const el = r.box("<canvas></canvas>");
      const e = r.mountElectric(el.firstChild, { kind: "border" },
        { reducedMotion: true, saveData: false });
      await wait(400); e.stop();
      return el.firstChild.width;`);
    expect(got).toBe(300);
  });

  it("lanyard: hangs again in the new width", async () => {
    const got = await run<number[]>(`const el = r.box("", "width:600px;" +
        "height:500px");
      const m = await r.mountLanyard(el, { text: { name: "A", role: "B",
        org: "C" } }, r.env);
      const w = () => el.querySelector("[role=button]").offsetWidth;
      const before = w();
      el.style.width = "240px"; el.style.height = "300px"; await wait(300);
      const out = [before, w(), el.querySelectorAll("[role=button]").length,
        m.rig ? 1 : 0];
      m.destroy();
      return [...out, el.childElementCount];`);
    expect(got[1]!).toBeLessThan(got[0]!);
    expect(got.slice(2)).toEqual([1, 1, 0]);
  });

  it("marquee: more copies for a wider view, none left after", async () => {
    const got = await run<number[]>(`const el = r.box(
        '<div style="display:flex;width:max-content">' +
        '<span style="width:100px;flex:none">a</span></div>',
        "width:150px;overflow:hidden");
      const strip = el.firstChild;
      const m = r.mountMarquee(strip, r.env);
      el.style.width = "750px"; await wait();
      const wide = strip.children.length;
      m.dispose();
      return [wide, strip.children.length];`);
    expect(got[0]! * 100).toBeGreaterThanOrEqual(850);
    expect(got[1]).toBe(1);
  });
});

describe("video", () => {
  it("screen: a pause before the first frame is not a failure", async () => {
    const got = await run<string[]>(`const el = r.box();
      const v = document.createElement("video");
      v.muted = true; v.src = "/slow.webm"; el.append(v);
      const why = [];
      const pb = r.createPlayback(v, (w) => why.push(w));
      pb.show(true); pb.show(false); await wait();
      const paused = pb.state();
      pb.show(true); await wait();
      const again = pb.state();
      pb.dispose(); await wait();
      return [paused, again, ...why];`);
    expect(got).toEqual(["paused", "playing"]);
  });

  it("hero: the fallback video rests off screen and leaves", async () => {
    const got = await run<unknown[]>(`const el = r.box();
      const h = r.mountHero(el, { ...r.env, webgl: false },
        { glbUrl: "/none.glb", videoUrl: "/slow.webm" });
      await wait(300);
      const v = () => el.querySelector("video");
      const seen = v().paused;
      window.scrollTo(0, 2000); await wait(300);
      const away = v().paused;
      window.scrollTo(0, 0); await wait(300);
      const back = v().paused;
      h.destroy();
      return [seen, away, back, el.querySelectorAll("video").length];`);
    expect(got).toEqual([false, true, false, 0]);
  });
});

describe("less motion asked for while the page is open", () => {
  it("spotlight, glare and dock go still and ignore the pointer",
    async () => {
      await motion("no-preference");
      await run(`const el = r.box('<div></div><div></div>' +
          '<nav><a href="#">one</a></nav>');
        const [a, b, nav] = el.children;
        a.style.cssText = b.style.cssText = "width:200px;height:100px";
        window.kept = [r.mountSpotlight(a, r.env), r.mountGlare(b, r.env),
          r.mountDock(nav, r.env)];`);
      await motion("reduce");
      const got = await run<string[]>(`await wait();
        const [a, b, nav] = document.body.firstChild.children;
        const link = nav.firstChild;
        ptr(a, "pointermove"); ptr(b, "pointerenter");
        const lr = link.getBoundingClientRect();
        ptr(link, "pointermove", lr.left + 2, lr.top + 2);
        const out = [a.style.getPropertyValue("--spot-x"),
          b.style.getPropertyValue("--glare-from"), link.style.transform];
        window.kept.forEach((k) => k.dispose());
        return out;`);
      expect(got).toEqual(["30.0%", "10%", "scale(1)"]);
    });

  it("flowing menu: the label stops running, then runs again", async () => {
    await motion("no-preference");
    await run(`const el = r.box('<a href="#">one</a>');
      window.kept = r.mountFlowing(el, r.env);`);
    const track = () => run<string>(`await wait();
      return document.querySelector(".nf-flow-track").style.animation;`);
    await motion("reduce");
    expect(await track()).toContain("none");
    await motion("no-preference");
    expect(await track()).not.toContain("none");
    await run(`window.kept.dispose();`);
  });

  it("cursor and tilt let go", async () => {
    await motion("no-preference");
    await run(`const el = r.box();
      window.kept = [r.mountCursor(r.env), r.mountTilt(el, r.env)];
      ptr(el, "pointermove", 10, 10); await wait(200);`);
    await motion("reduce");
    const got = await run<string[]>(`await wait();
      const el = document.body.firstChild;
      ptr(el, "pointermove", 20, 20); await wait(200);
      const out = [document.querySelector(".mf-cursor").style.opacity,
        el.style.transform];
      window.kept.forEach((k) => k.dispose());
      return out;`);
    expect(got).toEqual(["0", ""]);
  });

  it("image trail drops no more pictures", async () => {
    await motion("no-preference");
    await run(`const el = r.box();
      window.kept = r.mountImageTrail(el, ["${PNG.replace(/"/g, "")}"], r.env,
        { gap: 10 });`);
    await motion("reduce");
    const made = await run<number>(`await wait();
      const el = document.body.firstChild;
      for (let x = 0; x < 200; x += 20) ptr(el, "pointermove", x, 50);
      const n = window.kept.made(); window.kept.dispose(); return n;`);
    expect(made).toBe(0);
  });

  it("burn-through shows the colour picture and holds it", async () => {
    await motion("no-preference");
    const read = `const d = document.querySelector("canvas").getContext("2d")
      .getImageData(0, 0, 64, 64).data;
      let red = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] === 204 && d[i + 1] === 51) red++;
      }
      return red;`;
    await run(`const el = r.box("", "width:64px;height:64px");
      window.kept = await r.mountBurnThrough(el, "${PNG.replace(/"/g, "")}",
        r.env);`);
    expect(await run<number>(read)).toBeLessThan(64 * 64);
    await motion("reduce");
    expect(await run<number>(`await wait(); ${read}`)).toBe(64 * 64);
    expect(await run<number>(`ptr(document.querySelector("canvas"),
      "pointerleave"); await wait(); ${read}`)).toBe(64 * 64);
    await run(`window.kept.dispose();`);
  });

  it("text through a shader gives the plain words back", async () => {
    await motion("no-preference");
    await run(`const el = r.box("Words here", "width:300px;color:#000");
      window.kept = r.mountTextGl(el, r.env, { mode: "ascii" });`);
    await motion("reduce");
    const got = await run<unknown[]>(`await wait();
      const el = document.body.firstChild;
      const out = [el.querySelectorAll("canvas").length, el.style.color];
      window.kept.dispose(); return out;`);
    expect(got).toEqual([0, "rgb(0, 0, 0)"]);
    await motion("no-preference");
  });
});

describe("panels", () => {
  it("leave the row as they found it", async () => {
    const got = await run<string[]>(`const el = r.box(
        '<div class="fx-panel"><button>h</button><div class="fx-body">b' +
        '</div></div>');
      const m = r.mountPanels(el, { reducedMotion: false });
      await wait(); m.dispose();
      const p = el.firstChild;
      return [el.style.display, p.style.minWidth, p.style.transition];`);
    expect(got).toEqual(["", "", ""]);
    expect(errors).toEqual([]);
  });
});
