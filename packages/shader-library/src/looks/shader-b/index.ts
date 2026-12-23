// Lane shader-b: its looks in one list, their techniques and their rows.
import type { MarketingLookRow, MarketingTechnique } from "../types";
import { techniqueOf, type OwnLook } from "./kit";
import { FABRIC_1 } from "./fabric-1";
import { FABRIC_3 } from "./fabric-3";
import { FABRIC_2 } from "./fabric-2";
import { FORMS_1 } from "./forms-1";
import { GLASS_1 } from "./glass-1";
import { GLASS_3 } from "./glass-3";
import { GLASS_2 } from "./glass-2";
import { LIGHT_1 } from "./light-1";
import { LIGHT_3 } from "./light-3";
import { LIGHT_2 } from "./light-2";
import { PARTICLES_1 } from "./particles-1";
import { PARTICLES_3 } from "./particles-3";
import { PARTICLES_2 } from "./particles-2";
import { WATER_1 } from "./water-1";
import { WATER_3 } from "./water-3";
import { WATER_2 } from "./water-2";
import { WATER_4 } from "./water-4";

export const SHADER_B: readonly OwnLook[] = [
  ...LIGHT_1, ...LIGHT_3, ...GLASS_1, ...GLASS_3, ...FABRIC_1, ...FABRIC_3,
  ...WATER_1, ...WATER_3, ...PARTICLES_1, ...PARTICLES_3, ...LIGHT_2,
  ...GLASS_2, ...FABRIC_2, ...WATER_2, ...WATER_4, ...PARTICLES_2,
  ...FORMS_1];

export const SHADER_B_TECHNIQUES: readonly MarketingTechnique[] =
  SHADER_B.map(techniqueOf);

const hash = (s: string): number => [...s].reduce(
  (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

const step = (a: number, b: number): number =>
  (b - a) / 100 >= 1 ? 1 : 0.01;

const row = (o: OwnLook): MarketingLookRow => ({ id: o.id, name: o.name,
  tech: o.id, answers: [o.id], colours: [...o.colours],
  ranges: o.sliders.map(([, min, max, def], slot) =>
    ({ slot, min, max, step: step(min, max), def })),
  stops: null, grain: [0, 0.6, 0.01, 0.08], speed: [0, 3, 0.02, 1],
  choices: [{ key: "mirrored", options: ["off", "on"], def: "off" }],
  seed: [(hash(o.id) % 997) / 100, (hash(o.id) % 887) / 100] });

export const shaderBRows = (): MarketingLookRow[] => SHADER_B.map(row);
