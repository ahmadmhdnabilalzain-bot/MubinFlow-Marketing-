// What a phone needs from a live effect: nothing drawn off screen, no
// new drawing buffer each frame, and the still back when the browser
// takes the context away or motion is turned down.
import { transform } from "esbuild";
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingExportEffect } from "../src/export";
import { MARKETING_MOUNT } from "../src/export-react";
import { mount } from "../src/runtime";
import { fakePage } from "./audit-page";

const BRAND = ["#101820", "#ff2d2d"];
afterEach(() => vi.unstubAllGlobals());

function run() {
  const page = fakePage();
  page.install();
  mount(page.box as never, { preset: "orb", colours: BRAND,
    budget: { window: 1000, maxSlow: 999 } });
  return page;
}

describe("the page runtime on a phone", () => {
  it("stops drawing off screen and starts again in view", () => {
    const page = run();
    page.scrollAway();
    expect(page.queued()).toBe(0);
    page.showTab();
    expect(page.queued()).toBe(0);
    page.scrollBackIntoView();
    expect(page.queued()).toBe(1);
  });
  it("sizes the drawing buffer only when the box changes", () => {
    const page = run();
    page.step(16);
    const after = page.sizes();
    page.step(32);
    page.step(48);
    expect(page.sizes()).toBe(after);
    page.box.clientWidth = 200;
    page.step(64);
    expect(page.sizes()).toBe(after + 1);
  });
  it("shows the still when the context is lost", () => {
    const page = run();
    page.loseContext();
    expect(page.queued()).toBe(0);
    expect(page.canvases()).toBe(0);
    expect(page.box.style.background).toContain("#101820");
  });
  it("goes still when reduced motion is asked for", () => {
    const page = run();
    page.reduceMotion();
    expect(page.queued()).toBe(0);
    expect(page.box.style.background).toContain("#101820");
  });
});

async function html(page: ReturnType<typeof fakePage>): Promise<void> {
  const out = marketingExportEffect("orb", BRAND, { id: "b" }).html;
  page.install();
  new Function(out.slice(out.indexOf("<script>") + 8,
    out.lastIndexOf("</script>")))();
}
async function react(page: ReturnType<typeof fakePage>): Promise<void> {
  const { code } = await transform(MARKETING_MOUNT, { loader: "ts" });
  page.install();
  new Function(`${code}; return mfMount;`)()(page.box,
    { vs: "v", fs: "f", cols: [0, 0, 0], n: 1, budget: true,
      maxDpr: 1, scrollRate: 1 });
}

describe.each([["html", html], ["react", react]])("%s export", (_n, go) => {
  it("goes back to the still when the context is lost", async () => {
    const page = fakePage();
    await go(page);
    page.loseContext();
    page.scrollBackIntoView();
    expect(page.queued()).toBe(0);
    expect(page.canvases()).toBe(0);
  });
});
