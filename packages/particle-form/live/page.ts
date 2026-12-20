// The browser side of the live run and the tests: mounts a shape the
// Node side made, on a canvas at the top left of the page.
import { mountParticleForm, type MountOptions } from "../src/mount";
import type { FormShape } from "../src/form";

const g = globalThis as unknown as Record<string, unknown>;

g["PF"] = {
  mount(home: number[], width: number, height: number,
    o: MountOptions): void {
    document.body.style.cssText = "margin:0;background:#0d0d12";
    const c = document.createElement("canvas");
    c.style.display = "block";
    document.body.appendChild(c);
    const shape: FormShape = { home: new Float32Array(home), width,
      height, count: home.length / 2, box: { x0: 0, y0: 0, x1: 0, y1: 0 },
      gap: { left: 0, right: 0, top: 0, bottom: 0 } };
    g["H"] = mountParticleForm(c, shape, o);
  },
};
