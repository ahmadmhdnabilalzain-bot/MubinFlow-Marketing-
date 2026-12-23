import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, lab, type Lab } from "./audit-lab";

let l: Lab;
beforeAll(async () => {
  l = await lab(`export { mountTear } from "./fx/paper-fx/tear";
    export { mountPeel } from "./fx/paper-fx/peel";
    export { mountSlide } from "./fx/micro-tactile/slide";
    export { mountExpand } from "./fx/gallery-fx/expand";
    export { mountPathScrub } from "./fx/path-scrub/block";
    export { mountHScroll } from "./scroll/hscroll";`);
});
afterAll(async () => { await l.close(); });
const env = JSON.stringify(ENV);

describe("paper effects under a finger", () => {
  it("keeps a drag from turning into a page scroll", async () => {
    const p = await l.open(`<div><div id=t style="width:300px;height:90px">
      ticket</div></div><div id=s style="width:200px;height:90px">s</div>`);
    const got = await p.evaluate(`const t = document.getElementById("t");
      const s = document.getElementById("s");
      const a = L.mountTear(t, ${env}), b = L.mountPeel(s, ${env});
      const on = [t.style.touchAction, s.style.touchAction];
      a.dispose(); b.dispose();
      [on, [t.style.touchAction, s.style.touchAction]]`);
    expect(got).toEqual([["pan-x", "pan-y"], ["", ""]]);
    await p.context().close();
  });
});

describe("slide to confirm", () => {
  it("does not confirm when the browser takes the gesture away", async () => {
    const p = await l.open(`<div id=h style="width:300px"></div>`);
    const state = await p.evaluate(`const c = L.mountSlide(
        document.getElementById("h"), { label: "Pay" });
      const h = c.el.querySelector(".mt-handle");
      const r = c.el.getBoundingClientRect();
      const ev = (type, x) => h.dispatchEvent(new PointerEvent(type,
        { pointerId: 1, button: 0, clientX: x, bubbles: true }));
      h.setPointerCapture = () => {};
      ev("pointerdown", r.left); ev("pointermove", r.right);
      ev("pointercancel", r.right);
      c.state()`);
    expect(state).toBe("idle");
    await p.context().close();
  });
});

describe("the picture viewer", () => {
  it("covers the page on its own, with no page styles", async () => {
    const p = await l.open(`<ul id=g><li data-fx-item><button>
      <img alt="ring" width=40 height=40></button></li></ul>
      <div style="height:2000px">text</div>`);
    await p.evaluate(`L.mountExpand(document.getElementById("g"),
      { reducedMotion: true })`);
    await p.evaluate(() =>
      document.querySelector<HTMLElement>("#g button")!.click());
    const got = await p.evaluate(() => {
      const st = document.querySelector(".fx-stage") as HTMLElement;
      const x = st.querySelector("button")!.getBoundingClientRect();
      const r = st.getBoundingClientRect();
      return { pos: getComputedStyle(st).position, w: r.width, h: r.height,
        close: x.top >= 0 && x.bottom <= innerHeight, y: scrollY };
    });
    expect(got).toEqual({ pos: "fixed", w: 900, h: 700, close: true, y: 0 });
    await p.context().close();
  });
});

describe("the path scrub", () => {
  it("draws beside its own milestones on an unstyled mount", async () => {
    const p = await l.open(`<div style="height:400px"></div>
      <div id=h><p>one</p><p>two</p></div>`);
    const got = await p.evaluate(`const h = document.getElementById("h");
      const b = L.mountPathScrub(h, ${env});
      const top = h.querySelector("svg").getBoundingClientRect().top;
      const d = Math.abs(top - h.getBoundingClientRect().top);
      b.dispose(); [d < 1, h.style.position]`);
    expect(got).toEqual([true, ""]);
    await p.context().close();
  });
});

describe("the sideways track and the keyboard", () => {
  for (const dir of ["ltr", "rtl"]) {
    it(`brings a focused link into view, ${dir}`, async () => {
      const card = (i: number) => `<div style="flex:0 0 700px">
        <a href="#" id=a${i}>card ${i}</a></div>`;
      const p = await l.open(`<div dir=${dir}><section id=s><div>
        <div id=t style="display:flex">${[0, 1, 2, 3].map(card).join("")}
        </div></div></section><div style="height:900px"></div></div>`);
      await p.evaluate(`L.mountHScroll(document.getElementById("s"),
        document.getElementById("t"), ${env})`);
      await p.waitForFunction(() =>
        document.getElementById("s")!.style.blockSize !== "");
      for (let i = 0; i < 4; i++) await p.keyboard.press("Tab");
      await p.waitForFunction(() => {
        const r = document.activeElement!.getBoundingClientRect();
        const view = document.getElementById("t")!.parentElement!;
        return document.activeElement!.id === "a3" && r.left >= 0
          && view.scrollLeft === 0 && scrollY > 0
          && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
      }, undefined, { timeout: 4000 });
      await p.context().close();
    });
  }
});
