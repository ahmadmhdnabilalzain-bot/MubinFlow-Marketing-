// The two worked shots. Both engines render these from the same data.
import type { ShotInput } from "./schema";

export type Size = { width: number; height: number; seconds: number };
const FULL: Size = { width: 1080, height: 1920, seconds: 4 };

export function coffeeShot(size: Size = FULL, beans = 150,
  quality = { samples: 128, motionBlurSamples: 12 }): ShotInput {
  return {
    version: 1, name: "coffee-beans", seed: 7,
    canvas: { width: size.width, height: size.height, fps: 30,
      seconds: size.seconds },
    objects: [{
      id: "bean", count: beans,
      model: { kind: "bean", length: 1.2, crease: 0.9 },
      scatter: { center: [0, 70, 0], size: [7, 100, 7], minGap: 0.05,
        spin: 6 },
      scaleJitter: 0.1,
      material: { baseColor: "#33200f", colorJitter: 0.7, roughness: 0.46,
        clearcoat: 0.22, clearcoatRoughness: 0.3, bumpStrength: 0.35 },
      physics: { mode: "dynamic", density: 0.7, friction: 0.9,
        restitution: 0.5 },
    }],
    surface: {
      material: { baseColor: "#8a7660", roughness: 0.85, bumpStrength: 0.1 },
      friction: 0.8, restitution: 0.25,
      bounds: { halfX: 7, halfZ: 9, centerZ: -2 },
    },
    lights: [{ kind: "area", position: [-45, 55, 25], target: [0, 1, 0],
      intensity: 2.0, size: 28, color: "#fff1dd" }],
    environment: { kind: "studio", color: "#15171a", intensity: 0.4 },
    camera: { position: [0, 21, 33], lookAt: [0, 2.5, 0], fov: 32,
      push: { toPosition: [0, 15, 24], easing: "ease" },
      dof: { focus: [0, 1.5, 0], aperture: 0.12 } },
    simulation: { gravity: -250, substeps: 16, seed: 1, settleCheck: true },
    render: { samples: quality.samples, shutter: 0.5,
      motionBlurSamples: quality.motionBlurSamples, denoise: true,
      transparent: false, exposure: 0 },
  };
}

export function packShot(size: Size = FULL,
  quality = { samples: 128, motionBlurSamples: 8 }): ShotInput {
  return {
    version: 1, name: "pack-turn", seed: 3,
    canvas: { width: size.width, height: size.height, fps: 30,
      seconds: size.seconds },
    objects: [{
      id: "pack", count: 1,
      model: { kind: "can", radius: 3.4, height: 10, bevel: 0.25 },
      position: [0, 5.05, 0], rotation: [0, -54, 0],
      spinPerSecond: [0, 90, 0],
      material: { baseColor: "#ffffff", roughness: 0.32, metallic: 0.15,
        clearcoat: 0.6, clearcoatRoughness: 0.12,
        texture: "label-demo.png" },
      physics: { mode: "none" },
    }],
    surface: {
      material: { baseColor: "#1d1f24", roughness: 0.22, metallic: 0 },
      friction: 0.5, restitution: 0.1,
    },
    lights: [{ kind: "area", position: [-30, 30, 22], target: [0, 5, 0],
      intensity: 2.2, size: 30, color: "#fff4e6",
      sweep: { to: [30, 30, 22], from: 0.2 } },
    { kind: "area", position: [28, 18, -25], target: [0, 6, 0],
      intensity: 1.4, size: 10, color: "#dfeaff" }],
    environment: { kind: "studio", color: "#0c0d10", intensity: 0.8 },
    camera: { position: [0, 9, 34], lookAt: [0, 5, 0], fov: 28,
      frame: { subjects: ["pack"], fill: 0.74, fillTo: 0.84 },
      push: { toPosition: [0, 8, 28], easing: "ease" },
      dof: { focus: [0, 5, 0], aperture: 0.08 } },
    simulation: { gravity: -981, substeps: 4, seed: 1, settleCheck: false },
    render: { samples: quality.samples, shutter: 0.5,
      motionBlurSamples: quality.motionBlurSamples, denoise: true,
      transparent: false, exposure: 0 },
  };
}
