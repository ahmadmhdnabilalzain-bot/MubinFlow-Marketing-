// The walk-in driven in Chromium from the folder a double click opens.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Browser, BrowserContextOptions, Page } from "playwright-core";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildWalkIn } from "../src/walk-in/build";
import { insideFaults } from "../src/walk-in/checks";
import { launch } from "./serve";
// @ts-expect-error a plain module of the tools, no types
import { plantedDir } from "../../../tools/lib/planted-screens.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const screens = path.join(root, "docs/briefs/site-v3-client/screens");
const shot = (f: string) => path.join(screens, f);
const planted = (f: string) =>
  path.relative(screens, path.join(root, plantedDir(), f));
const leaf = (id: string, wide: string, narrow: string) => ({ id,
  name: `Product ${id}`, summary: "One line.", points: ["A point."],
  screen: { wide: shot(wide), narrow: shot(narrow) } });

let dir = "", url = "", browser: Browser;
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "walk-in-"));
  const data = { brand: "Brand", headline: "A headline", lead: "A lead.",
    colours: { ink: "#10151C", paper: "#F4F6F8", accent: "#F7C948",
      slate: "#AEB7C4" }, links: [{ label: "Demo", href: "#contact" }],
    contact: "Write to us.",
    model: path.join(root,
      "packages/site-runtime/src/walk-in/assets/folio.glb"),
    leaves: [
      leaf("a", "insurance-brokers/broker-home.webp",
        "insurance-brokers/broker-home-phone.webp"),
      // drawn by the test: no capture of the second product is filed
      leaf("b", planted("marketing-concepts.png"),
        planted("marketing-concepts-phone.png")),
      leaf("c", "projects/projects-project-home.png",
        "projects/projects-project-home-phone.png")] };
  await writeFile(path.join(dir, "data.json"), JSON.stringify(data));
  await buildWalkIn(path.join(dir, "data.json"), path.join(dir, "out"));
  url = pathToFileURL(path.join(dir, "out/index.html")).href;
  browser = await launch();
});
afterAll(async () => {
  await browser.close();
  await rm(dir, { recursive: true, force: true });
  await rm(path.join(root, plantedDir()), { recursive: true, force: true });
});

// each scene draws all the time: one left open starves the next
afterEach(async () => {
  for (const c of browser.contexts()) await c.close();
});

const LAPTOP = { viewport: { width: 1440, height: 900 } };
const SMALL = { viewport: { width: 960, height: 600 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true };

async function open(hash = "", options: BrowserContextOptions = LAPTOP) {
  const page = await (await browser.newContext(options)).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + hash);
  await page.waitForSelector("[data-walk-in][data-ready]");
  return { page, errors };
}
const state = (p: Page) => p.evaluate(() => window.walkIn!.stage!.state());
const arrived = (p: Page) => p.waitForSelector("article.shown");
const out = (p: Page) => p.waitForFunction(() =>
  !document.querySelector("article:not([hidden])") &&
  !window.walkIn!.stage!.state().travelling);
const hash = (p: Page) => p.evaluate(() => location.hash);
/** The camera at rest: the leaves' plates stand still for a few frames. */
const settled = (p: Page) => p.waitForFunction(() => {
  const w = window as never as { at?: string; still?: number };
  const now = [...document.querySelectorAll(".wi-leaf")].map((l) => {
    const r = l.getBoundingClientRect();
    return `${Math.round(r.x)},${Math.round(r.y)}`;
  }).join(" ");
  w.still = now === w.at ? (w.still ?? 0) + 1 : 0;
  w.at = now;
  return w.still >= 3;
});
const focused = (p: Page) =>
  p.evaluate(() =>
    (document.activeElement?.textContent ?? "").replace(/\s+/g, " "));

describe("before and without the 3D", () => {
  it("shows the words, the links and contact with no script", async () => {
    const page = await (await browser.newContext({ ...LAPTOP,
      javaScriptEnabled: false })).newPage();
    await page.goto(url);
    for (const s of ["A headline", "Demo", "Product c", "Write to us."]) {
      expect(await page.getByText(s, { exact: true }).first().isVisible())
        .toBe(true);
    }
  });
});

describe("walking in and out", () => {
  it("a press goes in; back returns to the same place", async () => {
    const { page, errors } = await open();
    expect((await state(page)).memory.textures).toBeGreaterThan(3);
    await page.getByRole("link", { name: "Product b" }).click();
    await arrived(page);
    expect(await hash(page)).toBe("#/b");
    expect((await state(page)).inside).toBe(true);
    expect(await insideFaults(page)).toEqual([]);
    await page.goBack();
    await out(page);
    expect(await hash(page)).toBe("");
    expect(await focused(page)).toBe("Product b");
    expect(errors).toEqual([]);
  });
  // four walks of at least 18 frames each, and the pictures are not the
  // point: a small desktop window keeps a software renderer's frames short
  it("Escape and the back control walk out", async () => {
    const { page } = await open("", SMALL);
    await page.getByRole("link", { name: "Product a" }).click();
    await arrived(page);
    await page.keyboard.press("Escape");
    await out(page);
    await page.getByRole("link", { name: "Product c" }).click();
    await arrived(page);
    await page.getByRole("link", { name: "Back to all systems" }).click();
    await out(page);
    expect(await hash(page)).toBe("");
  });
  it("a shared link opens inside, with a way out", async () => {
    const { page } = await open("#/c");
    await arrived(page);
    expect((await state(page)).inside).toBe(true);
    await page.keyboard.press("Escape");
    await out(page);
  });
  it("a press on the leaf itself goes in", async () => {
    const { page } = await open();
    await page.waitForTimeout(600);
    await page.mouse.click(720, 560);
    await arrived(page);
    expect(await hash(page)).toBe("#/b");
  });
});

describe("other ways in", () => {
  it("scroll turns the leaves one by one", async () => {
    const { page } = await open();
    await page.mouse.wheel(0, 900);
    await page.waitForFunction(() =>
      window.walkIn!.stage!.state().facing === 1);
    await page.mouse.wheel(0, 900);
    await page.waitForFunction(() =>
      window.walkIn!.stage!.state().facing === 2);
  });
  it("lets the lit leaf follow the scroll after walking out", async () => {
    const { page } = await open();
    await page.getByRole("link", { name: "Product b" }).click();
    await arrived(page);
    await page.keyboard.press("Escape");
    await out(page);
    await page.mouse.wheel(0, 900);
    await page.waitForFunction(() =>
      window.walkIn!.stage!.state().facing === 2);
    expect((await state(page)).hovered).toBeNull();
  });
  it("is used in full by keyboard, without a trap", async () => {
    const { page } = await open();
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      seen.push(await focused(page));
    }
    expect(seen).toEqual(["Demo", "Product a", "Product b", "Product c"]);
    await page.keyboard.press("Enter");
    await arrived(page);
    await page.keyboard.press("Shift+Tab");
    expect(await focused(page)).toBe("Back to all systems");
  });
  it("takes a swipe and a tap on a phone", async () => {
    const { page } = await open("", PHONE);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, x?: number) => cdp.send(
      "Input.dispatchTouchEvent", { type: type as "touchStart",
        touchPoints: x === undefined ? [] : [{ x, y: 600 }] });
    await touch("touchStart", 300);
    await touch("touchMove", 120);
    await touch("touchEnd");
    await page.waitForFunction(() =>
      window.walkIn!.stage!.state().facing === 1);
    await settled(page);
    await page.touchscreen.tap(195, 600);
    await arrived(page);
    expect(await hash(page)).toBe("#/b");
    expect(await insideFaults(page)).toEqual([]);
  });
  it("changes softly with no travel under reduced motion", async () => {
    const { page } = await open("", { ...LAPTOP,
      reducedMotion: "reduce" });
    // count the frames the walk itself takes: others are drawn before
    // it begins, while the page's picture is still loading
    await page.evaluate(() => {
      const stage = window.walkIn!.stage!, enter = stage.enter;
      stage.enter = async (...a) => {
        const from = stage.state().frames;
        await enter(...a);
        (window as never as { took: number }).took =
          stage.state().frames - from;
      };
    });
    await page.getByRole("link", { name: "Product a" }).click();
    await arrived(page);
    // the first frame drawn for the walk must already have ended it
    expect(await page.evaluate("window.took")).toBe(1);
  });
});

describe("the release bar", () => {
  it("draws nothing while still, under reduced motion", async () => {
    const { page } = await open("", { ...LAPTOP,
      reducedMotion: "reduce" });
    await page.waitForTimeout(500);
    const before = (await state(page)).memory;
    const frames = (await state(page)).frames;
    expect(frames).toBeGreaterThan(0);
    await page.waitForTimeout(600);
    expect((await state(page)).frames).toBe(frames);
    expect(before.textures).toBeGreaterThan(3);
  });
  it("does not shift the layout when the 3D takes over", async () => {
    const { page } = await open();
    await page.waitForTimeout(500);
    const shift = await page.evaluate(() => new Promise<number>((done) => {
      let sum = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry &
          { value: number })[]) sum += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      setTimeout(() => done(sum), 200);
    }));
    expect(shift).toBeLessThan(0.1);
  });
});

describe("leaving", () => {
  it("frees what the scene held", async () => {
    const { page } = await open();
    const left = await page.evaluate(() => window.walkIn!.stage!.destroy());
    expect(left.geometries).toBe(0);
    expect(left.textures).toBeLessThanOrEqual(1);
  });
});

describe("planted faults are caught", () => {
  const inside = async () => {
    const { page } = await open("#/a");
    await arrived(page);
    return page;
  };
  it("a soft picture at full size", async () => {
    const page = await inside();
    await page.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 320; c.height = 200;
      const img = document.querySelector<HTMLImageElement>(
        "article.shown .wi-full img")!;
      img.parentElement!.querySelector("source")!.remove();
      img.src = c.toDataURL();
      await img.decode();
    });
    expect(await insideFaults(page)).toEqual(["the picture is soft"]);
  });
  it("no way back", async () => {
    const page = await inside();
    await page.evaluate(() =>
      document.querySelector("article.shown .wi-back")!.remove());
    expect(await insideFaults(page)).toContain("there is no way back");
  });
  it("a trap for the keyboard", async () => {
    const page = await inside();
    await page.evaluate(() => addEventListener("keydown", (e) => {
      if (e.key === "Tab") e.preventDefault();
    }));
    expect(await insideFaults(page)).toEqual(["the keyboard is trapped"]);
  });
});
