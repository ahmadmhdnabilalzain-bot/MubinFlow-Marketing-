// The second round of worked shots: panels and a heap of beans.
import type { ShotInput } from "./schema";
import type { Size } from "./shots";

const FULL: Size = { width: 1080, height: 1920, seconds: 4 };
const Q = { samples: 128, motionBlurSamples: 8 };
type Quality = { samples: number; motionBlurSamples: number };

const panel = (id: string, image: string, pos: [number, number, number],
  yaw: number, finish: "glass" | "plastic" | "anodised" = "glass",
  spin = 0): ShotInput["objects"][number] => ({
  id, count: 1, position: pos, rotation: [0, yaw, 0],
  ...(spin ? { spinPerSecond: [0, spin, 0] as [number, number, number] }
    : {}),
  model: { kind: "panel", width: 12, height: 16, depth: 0.7, corner: 1.1,
    bevel: 0.16, image, glow: 0.9, finish },
  material: { baseColor: "#9aa2ad", roughness: 0.4 },
  physics: { mode: "none" },
} as never);

const render = (q: Quality, exposure = 0, radius = 2) => ({
  samples: q.samples, shutter: 0.5, motionBlurSamples: q.motionBlurSamples,
  denoise: true, transparent: false, exposure,
  contactShadow: { radius, strength: 0.85, samples: 16 } });

/** One panel turning slowly under a moving light over a dark floor. */
export function panelTurnShot(size: Size = FULL, q: Quality = Q): ShotInput {
  return {
    version: 1, name: "panel-turn", seed: 5,
    canvas: { width: size.width, height: size.height, fps: 30,
      seconds: size.seconds },
    objects: [panel("panel", "interface-overview.png", [0, 8.1, 0], -38,
      "glass", 19)],
    set: { kind: "void", floor: "#08090c", horizon: "#2b3548",
      horizonHeight: 12, backDistance: 220 },
    lighting: { rig: "darkEdge", target: [0, 8, 0], scale: 1.1,
      intensity: 0.8 },
    lights: [{ kind: "area", position: [-42, 24, 30], target: [0, 8, 0],
      intensity: 0.45, size: 6, sizeY: 60, color: "#fff4e6",
      sweep: { to: [42, 24, 30], from: 0.1, easing: [0.4, 0, 0.2, 1] } }],
    environment: { kind: "color", color: "#07080b", intensity: 0.6 },
    camera: { position: [0, 11, 44], lookAt: [0, 8, 0], fov: 26,
      frame: { subjects: ["panel"], fill: 0.74, fillTo: 0.82 },
      push: { toPosition: [2, 9, 38], easing: [0.3, 0, 0.2, 1] },
      dof: { focus: [0, 8.1, 0], aperture: 0.25 } },
    simulation: { gravity: -981, substeps: 4, seed: 1, settleCheck: false },
    render: render(q, 0),
  };
}

/** Three panels at three depths; the focus is pulled between them. */
export function panelDepthShot(size: Size = FULL, q: Quality = Q): ShotInput {
  return {
    version: 1, name: "panel-depth", seed: 9,
    canvas: { width: size.width, height: size.height, fps: 30,
      seconds: size.seconds },
    objects: [panel("near", "interface-overview.png", [-8, 8.1, 8], 16),
      panel("mid", "interface-growth.png", [3, 8.1, -14], 8, "plastic"),
      panel("far", "interface-list.png", [14, 8.1, -36], 0, "anodised")],
    set: { kind: "void", floor: "#08090c", horizon: "#232c3c",
      horizonHeight: 12, backDistance: 220 },
    lighting: { rig: "top", target: [4, 8, -12], scale: 1.4,
      intensity: 0.75 },
    lights: [],
    environment: { kind: "color", color: "#090a0e", intensity: 0.7 },
    camera: { position: [-6, 24, 50], lookAt: [4, 8, -14], fov: 30,
      frame: { subjects: ["near", "mid", "far"], fill: 0.86,
        safe: { top: 0.2, right: 0.06, bottom: 0.16, left: 0.06 } },
      focusPull: { keys: [{ at: 0.3, focus: "near" }, { at: 1.4,
        focus: "near" }, { at: 2.4, focus: "mid" }, { at: 3.3,
        focus: "far" }], easing: [0.5, 0, 0.15, 1] },
      push: { toPosition: [-3, 21, 46], easing: "ease" },
      dof: { focus: [-8, 8.1, 8], aperture: 1.1 } },
    simulation: { gravity: -981, substeps: 4, seed: 1, settleCheck: false },
    render: render(q, 0),
  };
}

/** Beans pour from a narrow source and pile into a mound. */
export function heapShot(size: Size = FULL, beans = 700,
  q: Quality = { samples: 128, motionBlurSamples: 12 }): ShotInput {
  return {
    version: 1, name: "bean-heap", seed: 11,
    canvas: { width: size.width, height: size.height, fps: 30,
      seconds: size.seconds },
    objects: [{
      id: "bean", count: beans,
      model: { kind: "bean", length: 1.2, crease: 0.9 },
      pour: { source: [0, 34, 0], radius: 1.0, from: 0.1, until: 3.3,
        speed: 70 },
      scaleJitter: 0.1,
      material: { baseColor: "#33200f", colorJitter: 0.7, roughness: 0.46,
        clearcoat: 0.22, clearcoatRoughness: 0.3, bumpStrength: 0.35 },
      physics: { mode: "dynamic", density: 0.7, friction: 1.0,
        restitution: 0.15, linearDamping: 0.5, angularDamping: 3 },
    }],
    surface: { material: { baseColor: "#8a7660", roughness: 0.85,
      colorJitter: 0 }, friction: 0.9, restitution: 0.2 } as never,
    set: { kind: "seamless", color: "#5f7873", colorTop: "#0b1110",
      radius: 30, backDistance: 40, height: 40, roughness: 0.6 },
    lighting: { rig: "softbox", target: [0, 3, 0], scale: 0.9,
      intensity: 0.8 },
    lights: [],
    environment: { kind: "studio", color: "#15171a", intensity: 0.4 },
    camera: { position: [0, 14, 30], lookAt: [0, 3, 0], fov: 30,
      frame: { subjects: ["bean"], fill: 0.92 },
      dof: { focus: [0, 2.5, 0], aperture: 0.14 } },
    simulation: { gravity: -500, substeps: 16, seed: 1, settleCheck: true },
    render: render(q, -0.3, 1.2),
  };
}

export const contactCamera = { position: [0, 34, 94] as
  [number, number, number], lookAt: [0, 1.5, 0] as [number, number, number],
fov: 24 };

/** A sphere resting on paper: where contact darkening is measured. */
export function contactShot(contact: boolean,
  size: { width: number; height: number } = { width: 540, height: 960 }):
  ShotInput {
  return {
    version: 1, name: "contact", seed: 2,
    canvas: { ...size, fps: 30, seconds: 1 },
    objects: [{ id: "ball", count: 1, position: [0, 3, 0],
      model: { kind: "sphere", radius: 3 },
      material: { baseColor: "#d8d2c8", roughness: 0.6 },
      physics: { mode: "none" } }],
    set: { kind: "tabletop", material: "paper", color: "#c9c4ba" },
    lights: [{ kind: "area", position: [0, 60, 8], target: [0, 0, 0],
      intensity: 1.0, size: 40 }],
    environment: { kind: "studio", color: "#202226", intensity: 0.9 },
    camera: { ...contactCamera, dof: { focus: [0, 1, 0], aperture: 0.02 } },
    render: { samples: 64, shutter: 0, motionBlurSamples: 2, denoise: true,
      transparent: false, exposure: 0, ...(contact ? { contactShadow:
        { radius: 2.2, strength: 1, samples: 20 } } : {}) },
  } as ShotInput;
}

/** Floor brightness 1.4 cm from the contact over 10 cm away. */
export function contactRatio(luma: Float32Array, w: number, h: number,
  project: (p: [number, number, number]) => [number, number]): number {
  const at = (x: number) => {
    const [u, v] = project([x, 0, 0]);
    const px = Math.round((u + 1) / 2 * w), py = Math.round((1 - v) / 2 * h);
    let s = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      s += luma[(py + dy) * w + px + dx]!;
    }
    return s / 25;
  };
  return (at(1.4) + at(-1.4)) / (at(10) + at(-10));
}
