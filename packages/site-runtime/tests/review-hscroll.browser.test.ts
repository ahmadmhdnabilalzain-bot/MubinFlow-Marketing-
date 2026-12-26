import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, lab, type Lab } from "./audit-lab";

let l: Lab;
beforeAll(async () => {
  l = await lab(`export { mountHScroll } from "./scroll/hscroll";`);
});
afterAll(async () => { await l.close(); });

describe("review-hscroll: a link already in view", () => {
  it("does not move the page when a mouse presses it", async () => {
    const card = (i: number) => `<div style="flex:0 0 700px">
      <a href="javascript:void 0" id=a${i}
      style="display:inline-block;padding:20px">
      card ${i}</a></div>`;
    const p = await l.open(`<section id=s><div>
      <div id=t style="display:flex">${[0, 1, 2].map(card).join("")}
      </div></div></section><div style="height:900px"></div>`);
    await p.evaluate(`L.mountHScroll(document.getElementById("s"),
      document.getElementById("t"), ${JSON.stringify(ENV)})`);
    await p.waitForFunction(() =>
      document.getElementById("s")!.style.blockSize !== "");
    await p.evaluate("scrollTo(0, 150)");
    // the track is placed a frame after the scroll: wait for that
    await p.waitForFunction(() => /translate3d\(-[1-9]/.test(
      document.getElementById("t")!.style.transform));
    // the mouse itself: a locator's click scrolls the page to retry
    const at = (await p.locator("#a1").boundingBox())!;
    await p.mouse.click(at.x + 5, at.y + 5);
    await p.waitForTimeout(100);
    expect(await p.evaluate("[scrollY, document.activeElement.id]"))
      .toEqual([150, "a1"]);
    await p.context().close();
  });
});
