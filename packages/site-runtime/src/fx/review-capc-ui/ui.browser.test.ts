import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "playwright-core";
import { ENV, startLab, type Lab } from "./helper";

let lab: Lab;
beforeAll(async () => { lab = await startLab(); });
afterAll(async () => { await lab.close(); });
const wait = (p: Page, ms: number) => p.waitForTimeout(ms);
const ev = JSON.stringify(ENV);

describe("nav-fx flowing menu", () => {
  const html = `<nav id=f><a href=#a style="display:block;height:60px">One</a>
    <a href=#b style="display:block;height:60px">Two</a></nav>`;
  it("keeps the highlight when the pointer comes straight back", async () => {
    const p = await lab.open(html);
    await p.evaluate(`Fx.nav.mountFlowing(document.getElementById("f"),${ev})`);
    await p.mouse.move(100, 30);
    await wait(p, 450);
    await p.mouse.move(100, 300); // leave: a hide is scheduled
    await wait(p, 60);
    await p.mouse.move(100, 30); // back in before it fires
    await wait(p, 700);
    const v = await p.evaluate(() => (document.querySelector(
      ".nf-flow-over") as HTMLElement).style.visibility);
    expect(v).toBe("visible");
  });
});

describe("nav-fx gooey", () => {
  const html = `<div id=w style="width:800px"><nav id=g
    style="display:flex;justify-content:center;gap:20px">
    <a href=#a style="padding:10px">One</a>
    <a href=#b aria-current=page style="padding:10px">Two</a></nav></div>`;
  it("re-places the highlight after the nav resizes", async () => {
    const p = await lab.open(html);
    await p.evaluate(`window.g = Fx.nav.mountGooey(
      document.getElementById("g"),${ev},{id:"goo-t"})`);
    await p.evaluate(() => { document.getElementById("w")!.style.width =
      "300px"; });
    // until the resize has been seen and the highlight moved
    await p.waitForFunction(() => {
      const it = document.querySelectorAll("#g a")[1] as HTMLElement;
      const b = document.querySelector(".nf-goo-blob") as HTMLElement;
      return b.style.transform.replace(/\s/g, "")
        === `translate(${it.offsetLeft}px,${it.offsetTop}px)`;
    });
    const r = await p.evaluate(() => {
      const it = document.querySelectorAll("#g a")[1] as HTMLElement;
      const b = document.querySelector(".nf-goo-blob") as HTMLElement;
      return { b: b.style.transform, want:
        `translate(${it.offsetLeft}px, ${it.offsetTop}px)` };
    });
    expect(r.b.replace(/\s/g, "")).toBe(r.want.replace(/\s/g, ""));
  });
  it("gives the items their own styles back on dispose", async () => {
    const p = await lab.open(html);
    const r = await p.evaluate(`(() => { const g = Fx.nav.mountGooey(
      document.getElementById("g"),${ev}); g.dispose();
      const a = document.querySelector("#g a");
      return [a.style.position, a.style.zIndex,
        document.getElementById("g").style.position]; })()`);
    expect(r).toEqual(["", "", ""]);
  });
});

describe("micro-tactile", () => {
  it("scrub: retyping the same number shows it formatted again", async () => {
    const p = await lab.open(`<div id=h></div>`);
    await p.evaluate(`Fx.tactile.mountScrub(document.getElementById("h"),
      {label:"n",value:1250})`);
    await p.focus(".mt-scrub");
    await p.keyboard.type("1250");
    await p.keyboard.press("Enter");
    expect(await p.textContent(".mt-scrub")).toBe("1,250");
  });
  it("scrub: a browser shortcut with a digit is left alone", async () => {
    const p = await lab.open(`<div id=h></div>`);
    await p.evaluate(`Fx.tactile.mountScrub(document.getElementById("h"),
      {label:"n",value:5})`);
    const prevented = await p.evaluate(() => {
      const e = new KeyboardEvent("keydown", { key: "1", ctrlKey: true,
        cancelable: true, bubbles: true });
      document.querySelector(".mt-scrub")!.dispatchEvent(e);
      return e.defaultPrevented;
    });
    expect(prevented).toBe(false);
  });
  it("squish: pressing and sliding off does not leave it squashed",
    async () => {
      const p = await lab.open(`<div id=h style="padding:50px"></div>`);
      await p.evaluate(`Fx.tactile.mountSquish(document.getElementById("h"),
        {label:"s"})`);
      const b = (await p.locator(".mt-switch").boundingBox())!;
      await p.mouse.move(b.x + 10, b.y + 10);
      await p.mouse.down();
      await p.mouse.move(b.x + 300, b.y + 300);
      await p.mouse.up();
      await wait(p, 1000);
      const sy = await p.evaluate(() => (document.querySelector(
        ".mt-thumb") as HTMLElement).style.getPropertyValue("--sy"));
      expect(Number(sy)).toBeGreaterThan(0.99);
    });
  it("hold: a right-button press does not confirm", async () => {
    const p = await lab.open(`<div id=h></div>`);
    await p.evaluate(`Fx.tactile.mountHold(document.getElementById("h"),
      {label:"Hold",ms:500})`);
    const b = (await p.locator(".mt-hold").boundingBox())!;
    await p.mouse.move(b.x + 20, b.y + 20);
    await p.mouse.down({ button: "right" });
    await wait(p, 800);
    await p.mouse.up({ button: "right" });
    expect(await p.getAttribute(".mt-hold", "data-state")).not.toBe("done");
  });
  it("slide: dragging with the right button does not confirm", async () => {
    const p = await lab.open(`<div id=h style="width:400px"></div>`);
    await p.evaluate(`Fx.tactile.mountSlide(document.getElementById("h"),
      {label:"Slide"})`);
    const h = (await p.locator(".mt-handle").boundingBox())!;
    const t = (await p.locator(".mt-slide").boundingBox())!;
    await p.mouse.move(h.x + 10, h.y + 10);
    await p.mouse.down({ button: "right" });
    await p.mouse.move(t.x + t.width - 5, h.y + 10, { steps: 8 });
    await p.mouse.up({ button: "right" });
    expect(await p.getAttribute(".mt-slide", "data-state")).not.toBe("done");
  });
});

describe("path-scrub", () => {
  it("dispose leaves the marker's own inline style alone", async () => {
    const p = await lab.open(`<svg viewBox="0 0 100 400" width=100 height=400>
      <path id=p d="M10 0 C10 100 90 100 90 400" stroke=#000 fill=none />
      <circle id=m r=4 style="fill:red"/></svg>`);
    const fill = await p.evaluate(`(() => { const b = Fx.path.mountBeam(
      document.getElementById("p"), ${ev}, { marker:
      document.getElementById("m"), rtl:false, force:"motion" });
      b.dispose(); return document.getElementById("m").style.fill; })()`);
    expect(fill).toBe("red");
  });
});
