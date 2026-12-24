// The walk-in driven in Chromium from the folder a double click opens.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Browser, BrowserContextOptions, Page } from "playwright-core";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildWalkIn } from "../src/walk-in/build";
import { arrivalFaults } from "../src/walk-in/checks";
import { stubPage } from "../src/walk-in/pages";
import { parseWalkIn } from "../src/walk-in/spec";
import { launch } from "./serve";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const screens = path.join(root, "docs/briefs/site-v3-client/screens");
const leaf = (id: string, file: string) => ({ id, name: `Product ${id}`,
  page: `${id}.html`,
  screen: { file: path.join(screens, file), focus: [0.2, 0.3, 0.4] } });
const data = { brand: "Brand", headline: "A headline", lead: "A lead.",
  colours: { ink: "#10151C", paper: "#F4F6F8", accent: "#F7C948",
    slate: "#AEB7C4" }, links: [{ label: "Demo", href: "demo.html" }],
  model: path.join(root,
    "packages/site-runtime/src/walk-in/assets/folio.glb"),
  leaves: [leaf("a", "insurance-brokers/broker-home.webp"),
    leaf("b", "marketing/marketing-month.webp"),
    leaf("c", "projects/projects-project-home.png")] };

let dir = "", url = "", browser: Browser;
const file = (n: string) => path.join(dir, n);
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "walk-in-"));
  await writeFile(file("data.json"), JSON.stringify(data));
  await buildWalkIn(file("data.json"), file("out"), { trial: true });
  url = pathToFileURL(file("out/index.html")).href;
  browser = await launch();
});
afterAll(async () => {
  await browser.close();
  await rm(dir, { recursive: true, force: true });
});

// each scene draws all the time: one left open starves the next
afterEach(async () => {
  for (const c of browser.contexts()) await c.close();
});

const LAPTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true };

const ready = (p: Page) => p.waitForSelector("[data-walk-in][data-ready]");
async function open(hash = "", options: BrowserContextOptions = LAPTOP) {
  const page = await (await browser.newContext(options)).newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + hash);
  await ready(page);
  return { page, errors };
}
const state = (p: Page) => p.evaluate(() => window.walkIn!.stage!.state());
const arrived = (p: Page, id: string) =>
  p.waitForURL((u) => u.pathname.endsWith(`/out/${id}.html`));
const settled = (p: Page) => p.waitForFunction(() =>
  window.walkIn?.stage && !window.walkIn.stage.state().travelling &&
  !document.querySelector("[data-inside], [data-leaving]"));
const focused = (p: Page) =>
  p.evaluate(() =>
    (document.activeElement?.textContent ?? "").replace(/\s+/g, " "));
const press = (p: Page, id: string) =>
  p.getByRole("link", { name: `Product ${id}` }).click();

describe("before and without the 3D", () => {
  it("shows words, links and each product's page without script",
    async () => {
      const page = await (await browser.newContext({ ...LAPTOP,
        javaScriptEnabled: false })).newPage();
      await page.goto(url);
      for (const s of ["A headline", "Demo", "Product c"]) {
        expect(await page.getByText(s, { exact: true }).first()
          .isVisible()).toBe(true);
      }
      await press(page, "b");
      await arrived(page, "b");
    });
  it("fetches the 3D only after the first picture", async () => {
    const html = await readFile(file("out/index.html"), "utf8");
    expect(html).not.toMatch(/<script[^>]*\ssrc=/);
  });
});

describe("walking in and out", () => {
  it("ends on the product's own page; back returns to its panel",
    async () => {
      const { page, errors } = await open();
      expect((await state(page)).memory.textures).toBeGreaterThan(3);
      await press(page, "b");
      await arrived(page, "b");
      expect(await arrivalFaults(page)).toEqual([]);
      await page.goBack();
      await ready(page);
      await settled(page);
      expect((await state(page)).facing).toBe(1);
      expect(errors).toEqual([]);
    });
  it("arrives with the page's heading already in view", async () => {
    const { page } = await open();
    await press(page, "b");
    await arrived(page, "b");
    const box = await page.locator("h1").boundingBox();
    expect(box!.y + box!.height).toBeLessThan(LAPTOP.viewport.height);
  });
  it("a press on the leaf itself goes in", async () => {
    const { page } = await open();
    await page.waitForTimeout(600);
    await page.mouse.click(720, 500);
    await arrived(page, "b");
  });
  it("Escape on the way in turns back and opens nothing", async () => {
    const { page } = await open();
    await press(page, "a");
    await page.keyboard.press("Escape");
    await settled(page);
    await page.waitForTimeout(1200);
    expect(page.url()).toBe(url);
  });
  it("the page's own way back faces the same panel", async () => {
    const { page } = await open();
    await press(page, "c");
    await arrived(page, "c");
    await page.getByRole("link", { name: "Back to all systems" }).click();
    await ready(page);
    expect((await state(page)).facing).toBe(2);
  });
  it("hides the words while the camera travels", async () => {
    const { page } = await open();
    await press(page, "a");
    await page.waitForFunction(() => +getComputedStyle(
      document.querySelector(".wi-head")!).opacity < 0.05);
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
  it("is used in full by keyboard, without a trap", async () => {
    const { page } = await open();
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      seen.push(await focused(page));
    }
    expect(seen).toEqual(["Demo", "Product a", "Product b", "Product c"]);
    await page.keyboard.press("Enter");
    await arrived(page, "c");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("Back to all systems");
  });
  it("takes a swipe and a tap on a phone", async () => {
    const { page } = await open("", PHONE);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, x?: number) => cdp.send(
      "Input.dispatchTouchEvent", { type: type as "touchStart",
        touchPoints: x === undefined ? [] : [{ x, y: 560 }] });
    await touch("touchStart", 300);
    await touch("touchMove", 120);
    await touch("touchEnd");
    await page.waitForFunction(() =>
      window.walkIn!.stage!.state().facing === 1);
    await page.waitForTimeout(1500);
    // the first tap picks the leaf out and offers to open it
    await page.touchscreen.tap(195, 560);
    await page.waitForSelector("[data-walk-in][data-armed='1']");
    await page.waitForTimeout(900);
    expect(page.url()).toBe(url);
    await page.touchscreen.tap(195, 560);
    await arrived(page, "b");
  });
  it("changes with no travel under reduced motion", async () => {
    const { page } = await open("", { ...LAPTOP,
      reducedMotion: "reduce" });
    const before = Date.now();
    await press(page, "a");
    await arrived(page, "a");
    expect(Date.now() - before).toBeLessThan(2000);
  });
});

describe("placed under a site's header", () => {
  it("a tap on a name goes in, without the page jumping first",
    async () => {
      const { page } = await open("", PHONE);
      await page.addStyleTag({ content: "body{padding-top:80px}" });
      await press(page, "a");
      await arrived(page, "a");
    });
});

describe("how the leaves move", () => {
  const leaves = async (p: Page) => (await state(p)).leaves;
  const still = () => window.walkIn!.stage!.state().leaves
    .every((l) => l.turn < 0.01);
  it("opens the outer leaves on arrival, once in a visit", async () => {
    const { page } = await open();
    const [left, middle, right] = await leaves(page);
    expect(Math.min(left!.turn, right!.turn)).toBeGreaterThan(0.05);
    expect(middle!.turn).toBeLessThan(0.01);
    await page.waitForFunction(still);
    await page.reload();
    await ready(page);
    for (const l of await leaves(page)) expect(l.turn).toBeLessThan(0.01);
  });
  it("turns a focused leaf to face and grows it a little", async () => {
    const { page } = await open();
    await page.waitForFunction(still);
    await page.getByRole("link", { name: "Product a" }).focus();
    await page.waitForFunction(() => {
      const [a, b] = window.walkIn!.stage!.state().leaves;
      return a!.scale > 1.035 && a!.turn > 0.1 && b!.scale < 1.001;
    });
  });
  it("stands at rest at once under reduced motion", async () => {
    const { page } = await open("", { ...LAPTOP,
      reducedMotion: "reduce" });
    for (const l of await leaves(page)) {
      expect(l.turn).toBeCloseTo(0, 3);
      expect(l.scale).toBeCloseTo(1, 6);
    }
  });
});

describe("an engraved leaf", () => {
  const shown = (p: Page, n: number, v: number) => p.waitForFunction(
    ([i, at]) => Math.abs(
      window.walkIn!.stage!.state().leaves[i!]!.screen - at!) < 0.02,
    [n, v]);
  it("shows its plan at rest and its screen when focused", async () => {
    const { page } = await open();
    await shown(page, 2, 0);
    await shown(page, 0, 1);
    await page.getByRole("link", { name: "Product c" }).focus();
    await shown(page, 2, 1);
    await page.getByRole("link", { name: "Product a" }).focus();
    await shown(page, 2, 0);
  });
  it("shows its screen when a phone brings it to the middle", async () => {
    const { page } = await open("", PHONE);
    await shown(page, 2, 0);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await shown(page, 2, 1);
  });
});

describe("the release bar", () => {
  it("draws nothing while still, under reduced motion", async () => {
    const { page } = await open("", { ...LAPTOP,
      reducedMotion: "reduce" });
    await page.waitForTimeout(500);
    const frames = (await state(page)).frames;
    expect(frames).toBeGreaterThan(0);
    await page.waitForTimeout(600);
    expect((await state(page)).frames).toBe(frames);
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
  it("frees what the scene held", async () => {
    const { page } = await open();
    const left = await page.evaluate(() => window.walkIn!.stage!.destroy());
    expect(left.geometries).toBe(0);
    expect(left.textures).toBeLessThanOrEqual(1);
  });
});

describe("an opening that leads to no full page", () => {
  it("is refused outside a trial", async () => {
    await expect(buildWalkIn(file("data.json"), file("release")))
      .rejects.toThrow(/a\.html: there is no page/);
  });
  it("is refused for one thin page among full ones (planted)",
    async () => {
      const spec = parseWalkIn(data);
      for (const l of spec.leaves) {
        const full = stubPage(spec, l).replaceAll("words not written yet",
          "Written.");
        await writeFile(file(l.page), l.id === "b" ?
          "<img data-walk-screen><ul><li>One</li></ul>" : full);
      }
      await expect(buildWalkIn(file("data.json"), file("release")))
        .rejects.toThrow(/b\.html: it has no section: what/);
    });
});

describe("planted faults are caught", () => {
  const there = async () => {
    const { page } = await open();
    await press(page, "a");
    await arrived(page, "a");
    return page;
  };
  it("a soft picture at full size", async () => {
    const page = await there();
    await page.evaluate(async () => {
      const c = document.createElement("canvas");
      c.width = 320; c.height = 200;
      const img = document.querySelector<HTMLImageElement>(
        "img[data-walk-screen]")!;
      img.src = c.toDataURL();
      await img.decode();
    });
    expect(await arrivalFaults(page)).toEqual(["the picture is soft"]);
  });
  it("no way back", async () => {
    const page = await there();
    await page.evaluate(() =>
      document.querySelector("[data-walk-back]")!.remove());
    expect(await arrivalFaults(page)).toContain("there is no way back");
  });
  it("a trap for the keyboard", async () => {
    const page = await there();
    await page.evaluate(() => addEventListener("keydown", (e) => {
      if (e.key === "Tab") e.preventDefault();
    }));
    expect(await arrivalFaults(page)).toEqual(["the keyboard is trapped"]);
  });
});
