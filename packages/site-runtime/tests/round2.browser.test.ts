import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, lab, type Lab } from "./audit-lab";

let l: Lab;
beforeAll(async () => {
  l = await lab(`export { splitElement } from "./split-text";
    export { mountCounter } from "./scroll/counter";
    export { bindTrigger } from "./web-b/clip";
    export { mountShaderBg } from "./shader-bg";
    export { mountHoverDistort } from "./interact/hover-distort";
    export { mountFluid } from "./web-b/fluid";
    export { disposeTree } from "./scenes/turntable";
    export * as THREE from "three";`);
});
afterAll(async () => { await l.close(); });
const env = JSON.stringify(ENV);

/** Records every WebGL context a canvas hands out. */
const SPY = `window.seen = [];
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...a) {
    const c = real.apply(this, a);
    if (c && /webgl/.test(a[0]) && !seen.includes(c)) seen.push(c);
    return c;
  };`;
const HELD = "seen.filter((c) => !c.isContextLost()).length";

describe("a name on a changing text", () => {
  it("sits only on an element that can carry one", async () => {
    const p = await l.open(`<div id=d>two words</div><h2 id=h>a title</h2>
      <span id=c></span>`);
    const got = await p.evaluate(`const at = (id) =>
        document.getElementById(id);
      const role = (id) => at(id).getAttribute("role");
      const a = L.splitElement(at("d"), "words");
      L.splitElement(at("h"), "words");
      L.mountCounter(at("c"), ${env}, { to: 40 });
      const on = [role("d"), role("h"), role("c")];
      a.revert();
      [on, role("d"), at("d").getAttribute("aria-label")]`);
    expect(got).toEqual([["img", null, "img"], null, null]);
    await p.context().close();
  });
});

describe("a 3D clip that plays on click", () => {
  it("plays from the keyboard too", async () => {
    const p = await l.open(`<div id=b style="width:100px;height:100px">`);
    await p.evaluate(`window.n = 0;
      window.off = L.bindTrigger({ plan: { trigger: "click",
        pinned: false }, click: () => ++n },
      document.getElementById("b"), {})`);
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Space");
    const got = await p.evaluate(`const b = document.getElementById("b");
      const was = [n, b.getAttribute("role"), b.getAttribute("aria-label"),
        document.activeElement === b];
      off(); [...was, b.getAttribute("role"), b.getAttribute("tabindex")]`);
    expect(got).toEqual([2, "button", "Play the animation", true,
      null, null]);
    await p.context().close();
  });
});

describe("graphics memory", () => {
  it("is given back by each block that goes", async () => {
    const p = await l.open(`<div id=a style="width:200px;height:100px">
      </div><div id=f style="width:200px;height:100px"></div>
      <div><img id=i width=50 height=50></div>`);
    await p.evaluate(SPY);
    const held = await p.evaluate<number[]>(`(async () => {
      const i = document.getElementById("i");
      const c = document.createElement("canvas");
      c.width = c.height = 4; i.src = c.toDataURL(); await i.decode();
      const bg = L.mountShaderBg(document.getElementById("a"), ${env},
        ["#111111", "#222222"]);
      const h = L.mountHoverDistort(i, ${env});
      const f = L.mountFluid(document.getElementById("f"), ${env});
      const before = ${HELD};
      bg.stop(); h.dispose(); f.stop();
      return [before, ${HELD}]; })()`) as number[];
    expect(held[0]).toBeGreaterThan(2);
    expect(held[1]).toBe(0);
    await p.context().close();
  });
  it("frees the pictures a model's materials hold", async () => {
    const p = await l.open("<p>x</p>");
    const freed = await p.evaluate(`const T = L.THREE; let n = 0;
      const tex = () => { const t = new T.Texture();
        t.addEventListener("dispose", () => n++); return t; };
      const mat = () => new T.MeshStandardMaterial(
        { map: tex(), normalMap: tex() });
      const g = new T.Group();
      g.add(new T.Mesh(new T.BoxGeometry(), [mat(), mat()]));
      L.disposeTree(g); n`);
    expect(freed).toBe(4);
    await p.context().close();
  });
});

describe("a block that changes size", () => {
  it("redraws the fluid at its new size", async () => {
    const p = await l.open(`<div id=f style="width:200px;height:100px">`);
    await p.evaluate(`window.f = L.mountFluid(
      document.getElementById("f"), ${env})`);
    await p.evaluate(`document.getElementById("f").style.width = "500px"`);
    await p.waitForFunction(
      `document.querySelector("#f canvas").width >= 500`, undefined,
      { timeout: 4000 });
    await p.context().close();
  });
});
