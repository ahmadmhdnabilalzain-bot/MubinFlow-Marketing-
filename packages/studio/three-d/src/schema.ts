// A 3D shot as data. Units: centimetres, seconds, degrees. Y is up.
import { z } from "zod";

const vec3 = z.tuple([z.number(), z.number(), z.number()]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "a colour like #5a3a22");
const pos = z.number().positive();
const unit = z.number().min(0).max(1);
const bez = z.number().min(0).max(1);
/** A named curve or a cubic bezier [x1, y1, x2, y2] (x in 0..1). */
export const curveSchema = z.union([
  z.enum(["linear", "ease", "in", "out"]),
  z.tuple([bez, z.number(), bez, z.number()]),
]);

export const materialSchema = z.object({
  baseColor: hex,
  colorJitter: unit.default(0),
  roughness: unit.default(0.5),
  metallic: unit.default(0),
  clearcoat: unit.default(0),
  clearcoatRoughness: unit.default(0.1),
  bumpStrength: unit.default(0),
  bumpScale: pos.default(0.15),
  /** Spread of roughness / colour across the surface (never one flat
   * value), and the size in cm of the patches it varies in. */
  roughnessVariation: unit.default(0),
  colorVariation: unit.default(0),
  variationScale: pos.default(6),
  /** Three.js: how strongly a flat floor reflects what stands on it
   * (Blender gets its reflections from the glossy surface). */
  mirror: unit.default(0),
  texture: z.string().min(1).optional(),
}).strict();

/** Licences a supplied model may carry (the ones asset-pipe records). */
export const GLB_LICENCES = ["CC0-1.0", "MIT"] as const;
const licenceWords = "a supplied model needs its licence stated as one of "
  + GLB_LICENCES.join(", ") + "; no other licence is accepted";

/** A GLB the writer supplies: fitted to `size` cm, base on the floor. */
const glbSchema = z.object({
  kind: z.literal("glb"),
  file: z.string().min(1),
  /** Longest side of the model once placed, in cm. */
  size: pos,
  licence: z.enum(GLB_LICENCES, { error: licenceWords }),
  source: z.string().min(1, "say where the model came from"),
  /** A clip of the file to play (Three.js), by its name. */
  clip: z.string().min(1).optional(),
  loop: z.boolean().default(true),
  rate: pos.default(1),
}).strict();

const proceduralModel = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("bean"), length: pos.default(1.2),
    crease: unit.default(0.5) }).strict(),
  z.object({ kind: z.literal("sphere"), radius: pos }).strict(),
  z.object({ kind: z.literal("box"), size: vec3 }).strict(),
  z.object({ kind: z.literal("can"), radius: pos, height: pos,
    bevel: pos.default(0.15) }).strict(),
  z.object({ kind: z.literal("panel"), width: pos, height: pos,
    depth: pos.default(0.8), corner: z.number().min(0).default(1),
    bevel: pos.default(0.12), image: z.string().min(1).optional(),
    glow: z.number().min(0).default(0),
    finish: z.enum(["glass", "plastic", "anodised"]).default("glass") })
    .strict(),
]);

const modelSchema = z.discriminatedUnion("kind", [
  ...proceduralModel.options, glbSchema]);

export const pourSchema = z.object({
  source: vec3,
  radius: pos.default(1.2),
  from: z.number().min(0).default(0),
  until: z.number().min(0).optional(),
  speed: z.number().min(0).default(30),
}).strict();

const scatterSchema = z.object({
  center: vec3,
  size: vec3,
  minGap: z.number().min(0).default(0),
  spin: z.number().min(0).default(2),
}).strict();

const objectSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, "lowercase letters, digits, -"),
  model: modelSchema,
  count: z.number().int().min(1).max(2000).default(1),
  scatter: scatterSchema.optional(),
  /** Beans leave a narrow source over time instead of starting at once. */
  pour: pourSchema.optional(),
  position: vec3.optional(),
  rotation: vec3.default([0, 0, 0]),
  spinPerSecond: vec3.optional(),
  scaleJitter: unit.default(0),
  material: materialSchema,
  physics: z.object({
    mode: z.enum(["dynamic", "static", "none"]),
    density: pos.default(0.7),
    friction: unit.default(0.6),
    restitution: unit.default(0.3),
    /** Rolling resistance: beans on a slope stop instead of rolling on. */
    linearDamping: z.number().min(0).default(0.1),
    angularDamping: z.number().min(0).default(0.8),
  }).strict(),
}).strict();

const lightSchema = z.object({
  kind: z.enum(["area", "directional", "point"]),
  position: vec3,
  target: vec3.default([0, 0, 0]),
  color: hex.default("#ffffff"),
  intensity: pos,
  size: pos.default(20),
  /** Second side of an area light (a strip); default the same. */
  sizeY: pos.optional(),
  castShadow: z.boolean().default(true),
  sweep: z.object({ to: vec3, from: z.number().min(0).default(0),
    until: z.number().min(0).optional(), easing: curveSchema.default("ease") })
    .strict().optional(),
}).strict();

const cameraSchema = z.object({
  position: vec3,
  lookAt: vec3,
  fov: z.number().min(5).max(120),
  push: z.object({ toPosition: vec3, easing: curveSchema.default("ease") })
    .strict().optional(),
  orbit: z.object({ degrees: z.number(), easing: curveSchema.default("ease") })
    .strict().optional(),
  dof: z.object({ focus: vec3, aperture: pos }).strict().optional(),
  /** Hold named objects inside a safe zone at a share of it, solved
   * for every frame (distance and aim); position gives the direction. */
  frame: z.object({
    subjects: z.array(z.string()).min(1),
    fill: z.number().min(0.1).max(1).default(0.8),
    fillTo: z.number().min(0.1).max(1).optional(),
    safe: z.object({ top: z.number().min(0).max(0.45).default(0.1),
      right: z.number().min(0).max(0.45).default(0.08),
      bottom: z.number().min(0).max(0.45).default(0.14),
      left: z.number().min(0).max(0.45).default(0.08) }).strict()
      .default({ top: 0.1, right: 0.08, bottom: 0.14, left: 0.08 }),
  }).strict().optional(),
  /** Focus keyed over time: a point or an object id at each key. */
  focusPull: z.object({
    keys: z.array(z.object({ at: z.number().min(0),
      focus: z.union([vec3, z.string()]) }).strict()).min(2),
    easing: curveSchema.default("ease"),
  }).strict().optional(),
}).strict();

const simulationSchema = z.object({
  gravity: z.number().default(-981),
  substeps: z.number().int().min(1).max(60).default(8),
  seed: z.number().int().min(0).default(1),
  settleCheck: z.boolean().default(true),
}).strict();

const renderSchema = z.object({
  samples: z.number().int().min(1).max(4096).default(64),
  shutter: z.number().min(0).max(1).default(0.5),
  motionBlurSamples: z.number().int().min(1).max(64).default(8),
  denoise: z.boolean().default(true),
  /** Three.js: darkening where objects touch, in cm and 0..1. */
  contactShadow: z.object({ radius: pos.default(1.5),
    strength: unit.default(0.8), samples: z.number().int().min(4)
      .max(64).default(16) }).strict().optional(),
  transparent: z.boolean().default(false),
  exposure: z.number().default(0),
}).strict();

const setSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("seamless"), color: hex,
    colorTop: hex.optional(), radius: pos.default(45),
    backDistance: pos.default(60), height: pos.default(260),
    width: pos.default(900), y: z.number().default(0),
    roughness: unit.default(0.8) }).strict(),
  z.object({ kind: z.literal("tabletop"),
    material: z.enum(["paper", "stone", "darkGloss"]),
    color: hex.optional(), size: pos.default(400),
    y: z.number().default(0) }).strict(),
  z.object({ kind: z.literal("void"), floor: hex.default("#07080a"),
    horizon: hex.default("#26303f"), horizonHeight: pos.default(26),
    backDistance: pos.default(220), y: z.number().default(0) }).strict(),
]);

const lightingSchema = z.object({
  rig: z.enum(["softbox", "darkEdge", "highKey", "top"]),
  target: vec3.default([0, 5, 0]),
  scale: pos.default(1),
  intensity: pos.default(1),
}).strict();

export const shotSchema = z.object({
  version: z.literal(1),
  name: z.string().min(1),
  seed: z.number().int().min(0),
  canvas: z.object({ width: z.number().int().min(16).max(4096),
    height: z.number().int().min(16).max(4096),
    fps: z.number().int().min(1).max(120),
    seconds: pos.max(60) }).strict(),
  objects: z.array(objectSchema).min(1),
  surface: z.object({ material: materialSchema,
    size: pos.default(400), friction: unit.default(0.7),
    restitution: unit.default(0.25), y: z.number().default(0),
    bounds: z.object({ halfX: pos, halfZ: pos, centerZ: z.number()
      .default(0), height: pos.default(60) }).strict().optional() })
    .strict().optional(),
  set: setSchema.optional(),
  lighting: lightingSchema.optional(),
  lights: z.array(lightSchema).default([]),
  environment: z.object({
    kind: z.enum(["studio", "color"]),
    color: hex.default("#202020"), intensity: z.number().min(0)
      .default(1) }).strict(),
  camera: cameraSchema,
  simulation: simulationSchema.default({ gravity: -981, substeps: 8,
    seed: 1, settleCheck: true }),
  render: renderSchema.default({ samples: 64, shutter: 0.5,
    motionBlurSamples: 8, denoise: true, transparent: false,
    exposure: 0 }),
}).strict();

export type Shot = z.infer<typeof shotSchema>;
export type ShotInput = z.input<typeof shotSchema>;
export type Material = z.infer<typeof materialSchema>;
export type SetInput = z.infer<typeof setSchema>;
export type Light = z.infer<typeof lightSchema>;
/** Models made in code; a GLB is `GlbModel` (see model-glb.ts). */
export type Model = z.infer<typeof proceduralModel>;
export type GlbModel = z.infer<typeof glbSchema>;
export type AnyModel = z.infer<typeof modelSchema>;
