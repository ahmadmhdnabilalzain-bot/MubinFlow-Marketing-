// One door for the five families: validates the options and builds.
import { buildAbstract } from "./abstract";
import { buildArcade } from "./arcade";
import { buildCoast } from "./coast";
import { buildDunes } from "./dunes";
import { buildInterior } from "./interior";
import { buildSet, SETS } from "./sets";
import { buildSky } from "./sky";
import { buildSkyline } from "./skyline";
import { buildStudio } from "./studio";
import { buildTerrain } from "./terrain";
import { FAMILY_IDS, FINISH_IDS, RIG_IDS, TIME_IDS, type EnvOptions,
  type EnvScene, type FamilyId, type Three } from "./types";

const BUILDERS = {
  sky: buildSky, coast: buildCoast, terrain: buildTerrain,
  interior: buildInterior, abstract: buildAbstract, dunes: buildDunes,
  skyline: buildSkyline, studio: buildStudio, arcade: buildArcade,
  ...Object.fromEntries(Object.keys(SETS).map((id) =>
    [id, (T: Three, o: EnvOptions) => buildSet(T, o, id)])) } as
  Record<FamilyId, (T: Three, o: EnvOptions) => EnvScene>;

const HEX = /^#[0-9a-fA-F]{6}$/;

export function envNormalise(raw: EnvOptions = {}): EnvOptions {
  const { time, form, accent, seed, rig, finish } = raw;
  if (typeof time === "string" && !(TIME_IDS as readonly string[])
    .includes(time)) throw new Error(`unknown time: ${time}`);
  if (typeof time === "number" && !Number.isFinite(time))
    throw new Error(`bad hour: ${time}`);
  if (form !== undefined && !["desktop", "phone", "still"].includes(form))
    throw new Error(`unknown form: ${form}`);
  if (accent !== undefined && !HEX.test(accent))
    throw new Error(`accent must be #rrggbb: ${accent}`);
  if (seed !== undefined && !Number.isInteger(seed))
    throw new Error("seed must be an integer");
  if (rig !== undefined && !(RIG_IDS as readonly string[]).includes(rig))
    throw new Error(`unknown rig: ${rig}`);
  if (finish !== undefined && !(FINISH_IDS as readonly string[])
    .includes(finish)) throw new Error(`unknown finish: ${finish}`);
  return { ...raw };
}

export function buildEnvironment(T: Three, family: FamilyId,
  options: EnvOptions = {}): EnvScene {
  const build = BUILDERS[family];
  if (!build) throw new Error(`unknown family: ${family}`);
  return build(T, envNormalise(options));
}

export const familyIds = (): readonly FamilyId[] => FAMILY_IDS;
