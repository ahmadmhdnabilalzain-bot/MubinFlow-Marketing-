// The R1 scene for the scene-kit renderer: two live windows and six
// waiting panels, one wide camera, one portrait camera.
import { marketing } from "./marketing.mjs";
import { insurance } from "./insurance.mjs";
import { waiting } from "./waiting.mjs";

const LIGHTS = [
  { kind: "area", position: [-2.5, -3, 3.2], target: [1.4, 0, 0.6],
    energy: 520, size: 3, color: "#fff4e6" },
  { kind: "area", position: [4.5, -2, 2], target: [1.4, 0, 0.6],
    energy: 150, size: 3, color: "#9fb8ff" },
  { kind: "area", position: [1.4, -4, 0.4], target: [1.4, 0, 0.5],
    energy: 120, size: 4, color: "#ffffff" }];

const MX = 2.64; // the wide scene's mirror line (x of its centre * 2)

function lightsFor(ar) {
  return LIGHTS.map((l) => ar ? { ...l, position: [MX - l.position[0],
    l.position[1], l.position[2]], target: [MX - l.target[0], l.target[1],
    l.target[2]] } : l);
}

export function build(layout, size) {
  const objects = [];
  const wide = layout === "wide" || layout === "wide-ar";
  const ar = layout === "wide-ar";
  if (wide) {
    const f = ar ? (x) => MX - x : (x) => x, s = ar ? -1 : 1;
    marketing([f(0.45), 0, 0.78], -9 * s, objects);
    insurance([f(1.95), 0.35, 0.82], 9 * s, objects);
    waiting([ar ? MX - 0.1 - 5 * 0.52 : 0.1, -0.2, 0.2], 0.52, 0,
      objects);
  } else {
    marketing([0.0, 0, 1.3], -5, objects);
    insurance([0.0, 0.7, 2.35], 0, objects);
    waiting([-0.5, -0.15, 0.62], 0.5, 0, objects, 3);
  }
  const cx = ar ? MX - 0.08 : 0.08;
  const pose = wide
    ? { position: [cx, -4.0, 0.62], lookAt: [cx, 0, 0.55] }
    : { position: [0.0, -3.4, 1.5], lookAt: [0.0, 0, 1.5] };
  return { version: 1, name: `r1-${layout}`, canvas: size, samples: 48,
    background: { color: "#0b0f14" },
    floor: { color: "#10151c" }, objects, lights: lightsFor(ar),
    camera: { fovDeg: wide ? 46 : 46,
      views: [{ type: "pose", pose: { ...pose, label: layout } }] },
    passes: ["beauty", "depth", "normal", "mask"] };
}
