// The camera path: one stop per chapter (hero, each sector, closing),
// with a swooping waypoint between stops so the camera travels on an
// arc round the ring instead of pushing in on one object. Each form has
// its own set piece: a distance, a height and a side offset.
import { CatmullRomCurve3, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

// dist: how far outside the object; rise: camera height; side: sideways
// slide (towards the next object); aim: height of the look-at point.
const SET = {
  shield: { dist: 7.4, rise: 1.6, side: -2.2, aim: 1.9 },
  tiers: { dist: 7.4, rise: 1.6, side: -2.2, aim: 1.9 },
  arcs: { dist: 8.6, rise: 0.8, side: 2.6, aim: 2.7 },
  frame: { dist: 9.4, rise: 5.2, side: -1.5, aim: 1.8 },
  columns: { dist: 8.2, rise: 0.9, side: 1.8, aim: 1.6 },
  stage: { dist: 9.0, rise: 3.8, side: 2.2, aim: 1.7 },
  dome: { dist: 8.0, rise: 2.8, side: -1.8, aim: 0.9 },
  building: { dist: 9.4, rise: 2.2, side: 2.4, aim: 2.0 },
  factory: { dist: 9.2, rise: 3.6, side: -2.4, aim: 1.4 },
};

export function buildPath(layout, split, rtl) {
  const k = split ? 1.4 : 1.55;
  const pos = [];
  const look = [];
  const shiftY = [];
  const heroLook = new Vector3(0, 1.1, 0.5);
  const hero = new Vector3(0, 8.6, 23);
  pos.push(heroLook.clone().add(hero.sub(heroLook).multiplyScalar(k)));
  look.push(heroLook);
  shiftY.push(split ? 0 : 0.22);
  const place = (p, set) => {
    const out = new Vector3(p.x, 0, p.z).normalize();
    const side = new Vector3().crossVectors(UP, out)
      .multiplyScalar(set.side * (rtl ? -1 : 1));
    const m = split ? 1 : 1.6;
    const c = new Vector3(p.x, 0, p.z).add(out.multiplyScalar(set.dist * m))
      .add(side).add(new Vector3(0, set.rise * (split ? 1 : 1.25), 0));
    return { c, l: new Vector3(p.x, set.aim, p.z) };
  };
  const stops = layout.filter((p) => p.status === 'live')
    .map((p) => place(p, SET[p.form] || SET.shield));
  const soon = layout.filter((p) => p.status !== 'live');
  if (soon.length) {
    // one wide pass over every coming-soon object, names only
    const mid = soon.reduce((a2, p) => a2.add(new Vector3(p.x, 0, p.z)),
      new Vector3()).multiplyScalar(1 / soon.length);
    stops.push(place({ x: mid.x, z: mid.z },
      { dist: 13, rise: 5, side: 2, aim: 1.2 }));
  }
  const swoop = (a, b) => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const flat = mid.clone().setY(0);
    const len = flat.length() || 1;
    // push the midpoint out to a wider, higher arc
    return mid.setY(mid.y + 2.6).add(flat.multiplyScalar(5 / len));
  };
  const all = [{ c: pos[0], l: look[0] }, ...stops,
    { c: new Vector3(0, 13.5, 12.5).multiplyScalar(split ? 1 : 1.35),
      l: new Vector3(0, 0.4, 0) }];
  const P = [];
  const L = [];
  all.forEach((s, i) => {
    if (i) {
      P.push(swoop(all[i - 1].c, s.c));
      L.push(all[i - 1].l.clone().lerp(s.l, 0.5).setY(1.2));
    }
    P.push(s.c);
    L.push(s.l);
    shiftY.push(split ? 0 : (i === 0 ? 0.22 : i === all.length - 1
      ? -0.12 : -0.25));
  });
  shiftY.splice(0, 1);
  return {
    count: all.length,
    pos: new CatmullRomCurve3(P, false, 'centripetal'),
    look: new CatmullRomCurve3(L, false, 'centripetal'),
    shiftY,
  };
}

export function sampleShift(shiftY, f) {
  const i = Math.min(Math.floor(f), shiftY.length - 2);
  const t = Math.min(Math.max(f - i, 0), 1);
  return shiftY[i] + (shiftY[i + 1] - shiftY[i]) * t;
}
