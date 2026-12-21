import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ENV, startLab, type Lab } from "./helper";

let lab: Lab;
beforeAll(async () => { lab = await startLab(true); });
afterAll(async () => { await lab.close(); });
const wait = (p: { waitForTimeout: (n: number) => Promise<void> }, n: number) =>
  p.waitForTimeout(n);

describe("cursor-image burn-through", () => {
  it("a host hidden at mount does not burn the whole picture", async () => {
    const p = await lab.open(`<div id=h style="display:none;width:400px;
      height:300px"></div>`);
    const cov = await p.evaluate(async () => {
      const c = document.createElement("canvas"); c.width = 200; c.height = 150;
      const g = c.getContext("2d")!; g.fillStyle = "#c06020";
      g.fillRect(0, 0, 200, 150);
      const host = document.getElementById("h")!;
      const b = await (window as any).Fx.cursor.mountBurnThrough(host,
        c.toDataURL("image/png"), { reducedMotion: false, coarsePointer: false,
          saveData: false, webgl: true, lowMemory: false, width: 1440,
          dpr: 1 });
      (window as any).b = b; host.style.display = "block";
      return b.coverage();
    });
    expect(cov).toBe(0);
    await p.mouse.move(50, 50); await p.mouse.move(60, 55);
    await wait(p, 100);
    const after = await p.evaluate(() => (window as any).b.coverage());
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThan(0.3);
  });
});

describe("webcam-grid", () => {
  const html = `<div id=w style="width:640px"><div id=h></div></div>`;
  const mount = (reduced: boolean) => `(() => {
    window.g = Fx.cam.mountWebcamGrid(
    document.getElementById("h"), { env: ${JSON.stringify(
    { ...ENV, reducedMotion: reduced })} }); })()`;
  // The picture as an 8 x 6 thumbnail of grey levels (top 60 per cent).
  async function thumb(p: import("playwright-core").Page) {
    return p.evaluate(() => {
      const c = document.querySelector("canvas.wcg__canvas") as
        HTMLCanvasElement;
      const t = document.createElement("canvas"); t.width = 8; t.height = 6;
      const g = t.getContext("2d")!;
      g.drawImage(c, 0, 0, c.width, c.height * 0.6, 0, 0, 8, 6);
      const d = g.getImageData(0, 0, 8, 6).data, out: number[] = [];
      for (let i = 0; i < d.length; i += 4) {
        out.push(d[i]! + d[i + 1]! + d[i + 2]!);
      }
      return out;
    });
  }
  // Mean difference between two thumbnails, 0 (same) to 1 (opposite).
  const gap = (a: number[], b: number[]) =>
    a.reduce((s, v, i) => s + Math.abs(v - b[i]!), 0) / a.length / 765;
  it("a snapshot stays a picture after the box is resized", async () => {
    const p = await lab.open(html);
    await p.evaluate(() => { document.getElementById("w")!.style.width =
      "300px"; });
    await p.evaluate(mount(true));
    await p.click(".wcg__btn");
    await p.waitForFunction(() => (window as any).g.state() === "snapshot");
    const before = await thumb(p);
    await p.evaluate(() => { document.getElementById("w")!.style.width =
      "640px"; });
    await wait(p, 300);
    const after = await thumb(p);
    expect(gap(before, after)).toBeLessThan(0.06);
  });
  it("opens no camera until a real press, and stops when it ends",
    async () => {
      const p = await lab.open(html);
      await p.evaluate(mount(false));
      await wait(p, 400);
      expect(await p.evaluate(() => (window as any).g.state())).toBe("idle");
      await p.click(".wcg__btn");
      await p.waitForFunction(() => (window as any).g.state() === "live");
      // the device ends (unplugged or permission withdrawn)
      await p.evaluate(() => {
        const v = document.querySelector("video") as HTMLVideoElement;
        (v.srcObject as MediaStream).getTracks().forEach((t) => {
          t.stop(); t.dispatchEvent(new Event("ended"));
        });
      });
      await wait(p, 200);
      expect(await p.evaluate(() => (window as any).g.state())).toBe("idle");
      expect(await p.evaluate(() => (window as any).g.button.textContent))
        .toMatch(/camera/i);
    });
});
