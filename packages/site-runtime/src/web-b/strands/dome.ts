// The half sphere under a dome of strands, built here from its own
// rings of points, so the page carries no three.js sphere class (4sz).
import { BufferGeometry, Float32BufferAttribute } from "three";

/** A hemisphere, pole up: `across` points round, `down` rings. */
export function domeGeometry(radius: number, across = 48,
  down = 12): BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const index: number[] = [];
  for (let iy = 0; iy <= down; iy += 1) {
    const v = iy / down, theta = v * Math.PI / 2;
    for (let ix = 0; ix <= across; ix += 1) {
      const u = ix / across, phi = u * Math.PI * 2;
      const x = -Math.cos(phi) * Math.sin(theta);
      const y = Math.cos(theta), z = Math.sin(phi) * Math.sin(theta);
      pos.push(radius * x, radius * y, radius * z);
      nor.push(x, y, z);
      uv.push(u, 1 - v);
    }
  }
  const at = (iy: number, ix: number) => iy * (across + 1) + ix;
  for (let iy = 0; iy < down; iy += 1) {
    for (let ix = 0; ix < across; ix += 1) {
      const a = at(iy, ix + 1), b = at(iy, ix);
      const c = at(iy + 1, ix), d = at(iy + 1, ix + 1);
      if (iy !== 0) index.push(a, b, d);
      index.push(b, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setIndex(index);
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return g;
}
