import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, lab, type Lab } from "./audit-lab";

let l: Lab;
beforeAll(async () => {
  l = await lab(`export { mountField } from "./gpu/field";
    export { mountSequence } from "./scroll/sequence";`);
});
afterAll(async () => { await l.close(); });
const env = JSON.stringify(ENV);

describe("the particle field", () => {
  it("starts nothing when removed while the GPU was starting", async () => {
    const p = await l.open(`<div id=f style="height:200px"></div>`);
    const got = await p.evaluate(`(async () => {
      let go, freed = 0, frames = 0;
      const runner = { rung: "webgl2", resize() {}, dispose() { freed++; },
        frame() { frames++; return true; }, readback: async () => null };
      const f = L.mountField(document.getElementById("f"), {
        disable: { webgpu: true },
        starts: { webgl2: () => new Promise((r) => { go = r; }) } }, ${env});
      f.dispose(); go(runner); await f.ready();
      await new Promise((r) => setTimeout(r, 200));
      return [freed, frames, document.querySelectorAll("canvas").length];
    })()`);
    expect(got).toEqual([1, 0, 0]);
    await p.context().close();
  });
});

describe("the image sequence", () => {
  const html = `<div id=s style="height:3000px">
    <canvas id=c style="position:sticky;top:0;width:100px;height:100px">
    </canvas></div>`;
  it("draws the wanted frame when it arrives after the scroll", async () => {
    const p = await l.open(html);
    await p.route("**/f/*", async (route) => {
      const i = Number(route.request().url().split("/").pop());
      if (i > 0) await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({ contentType: "image/svg+xml", body:
        `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">` +
        `<rect width="10" height="10" fill="rgb(${i * 20},0,0)"/></svg>` });
    });
    await p.evaluate(`scrollTo(0, 99999);
      L.mountSequence(document.getElementById("c"),
        document.getElementById("s"), ${env},
        { count: 10, src: (i) => "/f/" + i, ahead: 1 })`);
    await p.waitForFunction(() => (document.getElementById("c") as
      HTMLCanvasElement).getContext("2d")!
      .getImageData(50, 50, 1, 1).data[0] === 180,
    undefined, { timeout: 4000 });
    await p.context().close();
  });
  it("asks for a failing frame three times and no more", async () => {
    const p = await l.open(html);
    let asked = 0;
    await p.route("**/f/*", (route) => {
      asked++;
      return route.fulfill({ status: 404, body: "" });
    });
    await p.evaluate(`L.mountSequence(document.getElementById("c"),
      document.getElementById("s"), ${env},
      { count: 3, src: (i) => "/f/" + i })`);
    for (let y = 1; y < 25; y++) {
      await p.evaluate(`scrollTo(0, ${y * 20})`);
      await p.waitForTimeout(100);
    }
    expect(asked).toBe(9);
    await p.context().close();
  });
  const pixel = (p: import("playwright").Page) => p.evaluate(`document
    .getElementById("c").getContext("2d").getImageData(50, 50, 1, 1)
    .data[0]`);
  const svg = (red: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">` +
    `<rect width="10" height="10" fill="rgb(${red},0,0)"/></svg>`;
  it("shows a frame that loads on the third try", async () => {
    const p = await l.open(html);
    let asked = 0;
    await p.route("**/f/*", (route) => ++asked < 3
      ? route.fulfill({ status: 503, body: "" })
      : route.fulfill({ contentType: "image/svg+xml", body: svg(200) }));
    await p.evaluate(`L.mountSequence(document.getElementById("c"),
      document.getElementById("s"), ${env},
      { count: 1, src: (i) => "/f/" + i })`);
    await p.waitForTimeout(2000);
    expect([asked, await pixel(p)]).toEqual([3, 200]);
    await p.context().close();
  });
  it("keeps the last good frame where one will not load", async () => {
    const p = await l.open(html);
    await p.route("**/f/*", (route) => {
      const i = Number(route.request().url().split("/").pop());
      return i >= 5 && i < 9 ? route.fulfill({ status: 404, body: "" })
        : route.fulfill({ contentType: "image/svg+xml", body: svg(i * 20) });
    });
    await p.evaluate(`L.mountSequence(document.getElementById("c"),
      document.getElementById("s"), ${env},
      { count: 10, src: (i) => "/f/" + i, ahead: 9 })`);
    await p.waitForTimeout(2000);
    const at = (f: number) => p.evaluate(`scrollTo(0,
      (3000 - innerHeight) * ${f})`).then(() => p.waitForTimeout(200));
    await at(0.45);
    const before = await pixel(p);
    await at(0.75);
    expect(await pixel(p)).toBe(before);
    await p.context().close();
  });
});
