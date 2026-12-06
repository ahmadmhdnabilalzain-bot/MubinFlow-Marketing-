// A 3D shot as data. Units: centimetres, seconds, degrees. Y is up.
import { z } from "zod";

const vec3 = z.tuple([z.number(), z.number(), z.number()]);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "a colour like #5a3a22");
const pos = z.number().positive();
const unit = z.number().min(0).max(1);

export const materialSchema = z.object({
  baseColor: hex,
  colorJitter: unit.default(0),
  roughness: unit.default(0.5),
  metallic: unit.default(0),
  clearcoat: unit.default(0),
  clearcoatRoughness: unit.default(0.1),
  bumpStrength: unit.default(0),
  bumpScale: pos.default(0.15),
  texture: z.string().min(1).optional(),
}).strict();

const modelSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("bean"), length: pos.default(1.2),
    crease: unit.default(0.5) }).strict(),
  z.object({ kind: z.literal("sphere"), radius: pos }).strict(),
  z.object({ kind: z.literal("box"), size: vec3 }).strict(),
  z.object({ kind: z.literal("can"), radius: pos, height: pos,
    bevel: pos.default(0.15) }).strict(),
]);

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
  }).strict(),
}).strict();

const lightSchema = z.object({
  kind: z.enum(["area", "directional", "point"]),
  position: vec3,
  target: vec3.default([0, 0, 0]),
  color: hex.default("#ffffff"),
  intensity: pos,
  size: pos.default(20),
  castShadow: z.boolean().default(true),
  sweep: z.object({ to: vec3, from: z.number().min(0).default(0),
    until: z.number().min(0).optional() }).strict().optional(),
}).strict();

const cameraSchema = z.object({
  position: vec3,
  lookAt: vec3,
  fov: z.number().min(5).max(120),
  push: z.object({ toPosition: vec3, easing: z.enum(["linear", "ease"])
    .default("ease") }).strict().optional(),
  orbit: z.object({ degrees: z.number() }).strict().optional(),
  dof: z.object({ focus: vec3, aperture: pos }).strict().optional(),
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
  transparent: z.boolean().default(false),
  exposure: z.number().default(0),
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
  lights: z.array(lightSchema).min(1),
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
export type Model = z.infer<typeof modelSchema>;
