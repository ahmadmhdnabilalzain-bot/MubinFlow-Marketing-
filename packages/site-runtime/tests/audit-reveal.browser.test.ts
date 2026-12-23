import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, lab, type Lab } from "./audit-lab";

let l: Lab;
beforeAll(async () => {
  l = await lab(`export { reveal, HIDE_CSS } from "./reveal";
    export { mountClipReveal } from "./scroll/clip-reveal";`);
});
afterAll(async () => { await l.close(); });

// the last item sits in the bottom strip of a page at full scroll
const page = (attr: string) => `<div style="height:1500px"></div>
  <p ${attr} id=last style="height:30px;margin:0">last line</p>`;

describe("the foot of a page", () => {
  it("shows the last faded-in item", async () => {
    const p = await l.open(page("data-reveal"));
    await p.evaluate(`document.head.insertAdjacentHTML("beforeend",
      "<style>" + L.HIDE_CSS + "</style>");
      L.reveal(document, ${JSON.stringify(ENV)});
      scrollTo(0, 99999);`);
    await p.waitForFunction(() =>
      document.getElementById("last")!.dataset["revealed"] === "true",
    undefined, { timeout: 4000 });
    await p.context().close();
  });
  it("uncovers the last clipped item", async () => {
    const p = await l.open(page("data-clip"));
    await p.evaluate(`L.mountClipReveal(document, ${JSON.stringify(ENV)});
      requestAnimationFrame(() => scrollTo(0, 99999));`);
    await p.waitForFunction(() =>
      document.getElementById("last")!.style.clipPath === "",
    undefined, { timeout: 4000 });
    await p.context().close();
  });
});
