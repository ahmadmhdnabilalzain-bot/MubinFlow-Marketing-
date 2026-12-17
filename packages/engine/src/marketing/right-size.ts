import {
  marketingFormatAllowed,
  marketingProfileExcess,
  marketingProfileMissing,
} from "@payroll/contract";
import type {
  MarketingCapability,
  MarketingFormat,
  MarketingOutputProfile,
  MarketingPlatformId,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a right size could not be worked out, or a job was refused. */
export const MARKETING_RIGHT_SIZE_CODES = [
  "no-destinations", "duplicate-destination", "no-ceiling",
  "above-right-size", "missing-dimension", "format-not-allowed",
  "no-common-format", "bad-profile", "right-size-mismatch",
] as const;
export type MarketingRightSizeCode =
  (typeof MARKETING_RIGHT_SIZE_CODES)[number];
type Refused = MarketingRefusal<MarketingRightSizeCode>;
type P = MarketingOutputProfile;

/** A place a piece will show: a platform and its placement key. */
export type MarketingDestination = {
  platform: MarketingPlatformId;
  placement: string;
};

const NUM = ["width", "height", "frameRate", "bitRateKbps",
  "lengthSeconds"] as const;

function largest(values: (number | undefined)[]): number | undefined {
  const given = values.filter((v): v is number => v !== undefined);
  return given.length ? Math.max(...given) : undefined;
}

const formatsOf = (c: P): MarketingFormat[] =>
  [...new Set([c.format, ...(c.allowedFormats ?? [])])];

/** The formats every destination takes, the first destination's order. */
function commonFormats(ceilings: P[]): MarketingFormat[] {
  return formatsOf(ceilings[0]!).filter((f) =>
    ceilings.every((c) => formatsOf(c).includes(f)));
}

function merge(ceilings: P[], formats: MarketingFormat[]): P {
  const out: P = { format: formats[0]!, allowedFormats: formats };
  for (const k of NUM) {
    const v = largest(ceilings.map((c) => c[k]));
    if (v !== undefined) out[k] = v;
  }
  const sounds = ceilings.flatMap((c) => (c.sound ? [c.sound] : []));
  if (sounds.length) {
    out.sound = {
      channels: Math.max(...sounds.map((s) => s.channels)),
      sampleRateHz: Math.max(...sounds.map((s) => s.sampleRateHz)),
    };
  }
  return out;
}

const positive = (n: unknown) =>
  typeof n === "number" && Number.isFinite(n) && n > 0;

/** Whether every number a profile states is a finite number above 0. */
function validProfile(p: P): boolean {
  const nums = NUM.map((k) => p[k]).filter((v) => v !== undefined);
  const snd = p.sound ? [p.sound.channels + 1, p.sound.sampleRateHz] : [];
  return [...nums, ...snd].every(positive)
    && (p.sound === undefined || p.sound.channels >= 0);
}

function ceilingOf(caps: readonly MarketingCapability[],
  d: MarketingDestination): P | undefined {
  return caps.find((c) => c.platform === d.platform && c.offered
    && c.placement === d.placement && c.outputCeiling)?.outputCeiling;
}

/** The smallest profile that serves every destination, and each cut. */
export function marketingRightSize(input: {
  destinations: readonly MarketingDestination[];
  capabilities: readonly MarketingCapability[];
}): { ok: true; rightSize: P;
  cuts: { platform: MarketingPlatformId; placement: string;
    profile: P }[] } | Refused {
  if (input.destinations.length === 0) {
    return marketingRefuse("no-destinations",
      "A piece needs at least one destination.");
  }
  const keys = input.destinations.map((d) => `${d.platform}/${d.placement}`);
  if (new Set(keys).size !== keys.length) {
    return marketingRefuse("duplicate-destination",
      "A place appears more than once.");
  }
  const cuts = [];
  for (const d of input.destinations) {
    const profile = ceilingOf(input.capabilities, d);
    if (!profile) {
      return marketingRefuse("no-ceiling",
        `${d.platform} ${d.placement} states no output ceiling.`);
    }
    if (!validProfile(profile)) {
      return marketingRefuse("bad-profile",
        `${d.platform} ${d.placement} states a ceiling that is not valid.`);
    }
    cuts.push({ ...d, profile });
  }
  const ceilings = cuts.map((c) => c.profile);
  const formats = commonFormats(ceilings);
  if (formats.length === 0) {
    return marketingRefuse("no-common-format",
      "No file format suits every destination; split the destinations " +
      "into groups that share a format, and make one job for each group.");
  }
  return { ok: true, rightSize: merge(ceilings, formats), cuts };
}

/** Whether a job's asked profile is within the right size. */
export function marketingFitsProfile(asked: P, rightSize: P):
  { ok: true } | (Refused & { dimension: string }) {
  if (!validProfile(asked) || !validProfile(rightSize)) {
    return { ...marketingRefuse("bad-profile",
      "A number in a profile is not a finite number above zero."),
    dimension: "profile" };
  }
  const over = marketingProfileExcess(asked, rightSize)[0];
  if (over) {
    return { ...marketingRefuse("above-right-size",
      `The ${over} asked is above the right size.`), dimension: over };
  }
  const missing = marketingProfileMissing(asked, rightSize)[0];
  if (missing) {
    return { ...marketingRefuse("missing-dimension",
      `The ${missing} is not stated; the right size states it.`),
    dimension: missing };
  }
  if (!marketingFormatAllowed(asked, rightSize)) {
    return { ...marketingRefuse("format-not-allowed",
      "The format asked is not one the right size allows."),
    dimension: "format" };
  }
  return { ok: true };
}

const stable = (v: unknown): string => JSON.stringify(v, (_k, x) =>
  x && typeof x === "object" && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).sort(([a], [b]) =>
      (a < b ? -1 : 1))) : x);

/** A right size an agent supplied must be the one the engine works out
 * from the destinations (4i): the agent never states its own ceiling. */
export function marketingCheckSuppliedRightSize(input: {
  destinations: readonly MarketingDestination[];
  capabilities: readonly MarketingCapability[];
  supplied: P;
}): { ok: true; rightSize: P } | Refused {
  const r = marketingRightSize(input);
  if (!r.ok) return r;
  if (stable(r.rightSize) !== stable(input.supplied)) {
    return marketingRefuse("right-size-mismatch",
      "The right size given is not the one the destinations work out.");
  }
  return { ok: true, rightSize: r.rightSize };
}
