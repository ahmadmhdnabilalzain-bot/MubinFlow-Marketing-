// The camera path: one pose for each section, blended by scroll.
import * as THREE from "three";
import { stationPoint } from "./thread.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const DIR = document.documentElement.dir === "rtl" ? -1 : 1;

function at(i, back, up, side, ahead) {
  side *= DIR;
  const p = stationPoint(i);
  return { pos: p.clone().add(V(-back, up, side)),
    look: p.clone().add(V(ahead, 0.2, 0)) };
}

function wide(phone) {
  const c = stationPoint(3.5), d = phone ? 150 : 105;
  return { pos: c.clone().add(V(0, phone ? 40 : 30, DIR * d)),
    look: c.clone().add(V(0, 0, 0)) };
}

export function poseFor(kind, phone) {
  const k = phone ? 1.05 : 1;
  switch (kind) {
    case "hero": return at(0, 28 * k, 9, 20 * k, 10);
    case "0": return at(0, 11 * k, 2.4, 15 * k, 3);
    case "1": return at(1, 14 * k, 4, 20 * k, 8);
    case "more0": return at(2, 11 * k, 2.4, 15 * k, 3);
    case "more1": return wide(phone);
    default: return at(4, 20, 70, 20, 0);
  }
}

export function sectionKeys(root, phone) {
  const keys = [];
  const add = (y, kind) => keys.push({ y, ...poseFor(kind, phone) });
  for (const el of root.querySelectorAll("[data-cam]")) {
    const r = el.getBoundingClientRect(), top = r.top + scrollY;
    const kind = el.dataset.cam;
    if (kind === "more") {
      add(top + r.height * 0.3, "more0");
      add(top + r.height * 0.85, "more1");
    } else add(top + r.height * (kind === "end" ? 0 : 0.5), kind);
  }
  return keys.sort((a, b) => a.y - b.y);
}

const ease = (t) => t * t * (3 - 2 * t);

export function poseAt(keys, y, out) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].y <= y) a = keys[i];
    if (keys[i].y > y) { b = keys[i]; break; }
    b = keys[i];
  }
  const t = a === b ? 0 : ease((y - a.y) / (b.y - a.y));
  out.pos.lerpVectors(a.pos, b.pos, t);
  out.look.lerpVectors(a.look, b.look, t);
  return out;
}
