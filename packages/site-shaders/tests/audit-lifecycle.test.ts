// A block that has gone back to its still stays still, and lets its
// WebGL context go; export text stays inside its own markup.
import { transform } from "esbuild";
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingExportEffect } from "../src/export";
import { MARKETING_MOUNT } from "../src/export-react";
import { mount } from "../src/runtime";
import { fakePage } from "./audit-page";

const BRAND = ["#101820", "#ff2d2d"];

afterEach(() => vi.unstubAllGlobals());

async function html(page: ReturnType<typeof fakePage>): Promise<void> {
  const out = marketingExportEffect("orb", BRAND, { id: "b" }).html;
  const js = out.slice(out.indexOf("<script>") + 8,
    out.lastIndexOf("</script>"));
  page.install();
  new Function(js)();
}

async function react(page: ReturnType<typeof fakePage>): Promise<void> {
  const { code } = await transform(MARKETING_MOUNT, { loader: "ts" });
  page.install();
  new Function(`${code}; return mfMount;`)()(page.box,
    { vs: "v", fs: "f", cols: [0, 0, 0], n: 1, budget: true,
      maxDpr: 1, scrollRate: 1 });
}

describe.each([["html", html], ["react", react]])("%s export", (_n, run) => {
  it("stays still after reduced motion is asked for", async () => {
    const page = fakePage();
    await run(page);
    expect(page.queued()).toBe(1);
    page.reduceMotion();
    page.scrollBackIntoView();
    expect(page.queued()).toBe(0);
    expect(page.lost()).toBe(1);
  });
});

describe("the page runtime", () => {
  it("does not restart once the frame budget has tripped", () => {
    const page = fakePage();
    page.install();
    mount(page.box as never, { preset: "orb", colours: BRAND,
      budget: { window: 2, maxSlow: 1 } });
    for (let t = 0; t < 4; t++) page.step(t * 100);
    page.showTab();
    expect(page.queued()).toBe(0);
    expect(page.lost()).toBe(1);
  });
  it("shows the still when the shader will not build", () => {
    const page = fakePage({ compiles: false });
    page.install();
    mount(page.box as never, { preset: "orb", colours: BRAND });
    expect(page.canvases()).toBe(0);
    expect(page.box.style.background).toContain("#101820");
  });
});

describe("the html text", () => {
  it("keeps options inside their attribute and script", () => {
    const out = marketingExportEffect("orb", BRAND, { id: 'a"<b',
      atlas: "</script><i>", poster: "o'k\"><i>.jpg" }).html;
    expect(out.match(/<\/script>/g)).toHaveLength(1);
    expect(out.match(/<i>/g)).toBeNull();
    expect(out).toContain('id="a&quot;&lt;b"');
    expect(out).toContain("o%27k");
  });
});
