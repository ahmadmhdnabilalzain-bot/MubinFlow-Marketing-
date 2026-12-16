// The R1 scene for the scene-kit renderer: two live windows and six
// waiting panels, one wide camera, one portrait camera.
import { marketing } from "./marketing.mjs";
import { insurance } from "./insurance.mjs";
import { waiting } from "./waiting.mjs";

const LIGHTS = [
  { kind: "area", position: [-2.5, -3, 3.2], target: [1.4, 0, 0.6],
    energy: 900, size: 3, color: "#fff4e6" },
  { kind: "area", position: [4.5, -2, 2], target: [1.4, 0, 0.6],
    energy: 150, size: 3, color: "#9fb8ff" },
  { kind: "area", position: [1.4, -4, 0.4], target: [1.4, 0, 0.5],
    energy: 120, size: 4, color: "#ffffff" }];

export function build(layout, size) {
  const objects = [];
  if (layout === "wide") {
    marketing([0.45, 0, 0.78], -9, objects);
    insurance([1.95, 0.35, 0.82], 9, objects);
    waiting([0.1, -0.2, 0.2], 0.52, 0, objects);
  } else {
    marketing([0.0, 0, 1.1], -5, objects);
    insurance([0.0, 1.6, 2.0], 0, objects);
    waiting([-0.5, -0.15, 0.5], 0.5, 0, objects, 3);
  }
  const pose = layout === "wide"
    ? { position: [0.65, -3.15, 0.74], lookAt: [0.65, 0, 0.62] }
    : { position: [0.0, -3.2, 1.15], lookAt: [0.0, 0, 1.15] };
  return { version: 1, name: `r1-${layout}`, canvas: size, samples: 48,
    background: { color: "#0b0f14" },
    floor: { color: "#10151c" }, objects, lights: LIGHTS,
    camera: { fovDeg: layout === "wide" ? 46 : 58,
      views: [{ type: "pose", pose: { ...pose, label: layout } }] },
    passes: ["beauty", "depth", "normal", "mask"] };
}
