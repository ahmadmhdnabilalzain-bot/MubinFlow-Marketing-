import { BufferGeometry, BufferAttribute } from 'three';
import { COUNT, strand } from './strands.mjs';

const SEG = 220;

// One ribbon per specialist: two vertices per step, side -1 / +1.
export function buildStrands() {
  const vc = COUNT * (SEG + 1) * 2;
  const pos = new Float32Array(vc * 3);
  const us = new Float32Array(vc * 2);
  const A = new Float32Array(vc * 4);
  const B = new Float32Array(vc * 4);
  const C = new Float32Array(vc * 4);
  const idx = new Uint32Array(COUNT * SEG * 6);
  let v = 0;
  let t = 0;
  for (let i = 0; i < COUNT; i++) {
    const p = strand(i);
    const base = v;
    for (let k = 0; k <= SEG; k++) {
      for (const side of [-1, 1]) {
        us.set([k / SEG, side], v * 2);
        A.set([p.a1, p.f1, p.p1, p.v1], v * 4);
        B.set([p.a2, p.f2, p.p2, p.v2], v * 4);
        C.set([p.s, p.z, p.speed, p.ph], v * 4);
        v++;
      }
    }
    for (let k = 0; k < SEG; k++) {
      const a = base + k * 2;
      idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], t);
      t += 6;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aUS', new BufferAttribute(us, 2));
  g.setAttribute('aA', new BufferAttribute(A, 4));
  g.setAttribute('aB', new BufferAttribute(B, 4));
  g.setAttribute('aC', new BufferAttribute(C, 4));
  g.setIndex(new BufferAttribute(idx, 1));
  return g;
}
