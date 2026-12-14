// The camera path: one stop per chapter (hero, each sector, closing),
// built from the ring layout, so a new sector adds a stop by itself.
import { CatmullRomCurve3, Vector3 } from 'three';

const UP = new Vector3(0, 1, 0);

export function buildPath(layout, aspect, rtl) {
  const portrait = aspect < 0.85;
  const k = portrait ? 1.2 : 1;
  const pos = [];
  const look = [];
  const shiftY = [];
  const hero = new Vector3(0, 8.4, 22.5);
  const heroLook = new Vector3(0, 1.1, 0.5);
  pos.push(heroLook.clone().add(hero.clone().sub(heroLook).multiplyScalar(k)));
  look.push(heroLook);
  shiftY.push(portrait ? 0.2 : 0);
  layout.forEach((p, i) => {
    const out = new Vector3(p.x, 0, p.z).normalize();
    const side = new Vector3().crossVectors(UP, out).multiplyScalar(
      rtl ? -1.3 : 1.3);
    const live = i < layout.live;
    const dist = (live ? 8.6 : 9.2) * (portrait ? 1.28 : 1);
    const rise = (live ? 3.0 : 3.6) * (portrait ? 1.3 : 1);
    pos.push(new Vector3(p.x, 0, p.z).add(out.multiplyScalar(dist))
      .add(side).add(new Vector3(0, rise, 0)));
    look.push(new Vector3(p.x, live ? 1.7 : 1.5, p.z));
    shiftY.push(portrait ? -0.15 : 0);
  });
  const end = new Vector3(0, 12.5, 11.5);
  pos.push(end.multiplyScalar(portrait ? 1.5 : 1));
  look.push(new Vector3(0, 0.4, 0));
  shiftY.push(portrait ? -0.1 : 0);
  return {
    count: pos.length,
    pos: new CatmullRomCurve3(pos, false, 'centripetal'),
    look: new CatmullRomCurve3(look, false, 'centripetal'),
    shiftY,
    portrait,
  };
}

export function sampleShift(shiftY, f) {
  const i = Math.min(Math.floor(f), shiftY.length - 2);
  const t = f - i;
  return shiftY[i] + (shiftY[i + 1] - shiftY[i]) * Math.min(Math.max(t, 0), 1);
}
