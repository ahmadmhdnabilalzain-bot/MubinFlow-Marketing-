// The camera path: one pose for each section, blended by scroll.
import * as THREE from "three";
import { stationPoint } from "./thread.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function at(i, back, up, side, ahead) {
  const p = stationPoint(i);
  return { pos: p.clone().add(V(-back, up, side)),
    look: p.clone().add(V(ahead, 0.2, 0)) };
}

export function poseFor(kind, phone) {
  const k = phone ? 1.35 : 1;
  switch (kind) {
    case "hero": return at(0, 30 * k, 7, 21 * k, 12);
    case "0": return at(0, 11 * k, 2.4, 15 * k, 3);
    case "1": return at(1, 11 * k, 2.4, 15 * k, 3);
    case "more0": return at(2, 11 * k, 2.4, 15 * k, 3);
    case "more1": return at(7, 11 * k, 2.4, 15 * k, 3);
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
