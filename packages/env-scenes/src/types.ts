// The shared shapes of the environment scenes. A family is one kind
// of world; a time is a named hour; a form is where it will run.
import type * as ThreeNs from "three";

export type Three = typeof ThreeNs;

export const FAMILY_IDS = ["sky", "coast", "terrain", "interior",
  "abstract", "dunes", "skyline", "studio", "arcade", "oasis", "creek",
  "fort", "gallery"] as const;
export type FamilyId = (typeof FAMILY_IDS)[number];

export const TIME_IDS = ["dawn", "noon", "dusk", "night"] as const;
export type TimeId = (typeof TIME_IDS)[number];

/** Lighting rigs: how the same world is lit (rigs.ts). */
export const RIG_IDS = ["daylight", "golden", "overcast", "softbox",
  "moonlit", "lamplit"] as const;
export type RigId = (typeof RIG_IDS)[number];

/** Material finishes for the hero pieces (finishes.ts). */
export const FINISH_IDS = ["matte", "satin", "gloss", "chrome", "frosted",
  "brushed"] as const;
export type FinishId = (typeof FINISH_IDS)[number];

/** phone: lighter geometry; still: first view, no motion. */
export type Form = "desktop" | "phone" | "still";

export interface EnvOptions {
  /** A named time or an hour 0..24 (decimals allowed). */
  time?: TimeId | number;
  form?: Form;
  /** A brand colour: the lamp, the buoy, the shapes pick it up. */
  accent?: string;
  /** Right-to-left pages mirror the camera's sideways travel. */
  rtl?: boolean;
  /** The same seed always builds the same world. */
  seed?: number;
  /** How the world is lit; the time of day still sets the sky. */
  rig?: RigId;
  /** The finish of the hero pieces: shapes, towers, plinth, columns. */
  finish?: FinishId;
}

export interface Lighting {
  hour: number;
  /** Sun height: 1 overhead, 0 on the horizon, negative below. */
  sunElevation: number;
  sunAzimuth: number;
  sunColour: string;
  sunIntensity: number;
  ambient: number;
  zenith: string;
  horizon: string;
  fog: string;
  /** 0 by day, 1 at night: how many stars show. */
  stars: number;
  /** A back light that rims the pieces; 0 when the rig has none. */
  rim: number;
  rimColour: string;
}

export interface EnvScene {
  family: FamilyId;
  scene: ThreeNs.Scene;
  camera: ThreeNs.PerspectiveCamera;
  lighting: Lighting;
  /** Moves what moves (water, clouds, shapes); seconds. */
  update(seconds: number): void;
  /** Puts the camera on its path; progress 0..1. */
  place(progress: number): void;
  /** Triangles in the scene: the phone budget is counted on it. */
  triangles(): number;
  dispose(): void;
}
