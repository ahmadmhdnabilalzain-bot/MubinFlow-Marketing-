import {
  marketingFormatAllowed,
  marketingProfileExcess,
  marketingProfileMissing,
} from "@payroll/contract";
import type {
  MarketingCapability,
  MarketingOutputProfile,
  MarketingPlatformId,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a right size could not be worked out, or a job was refused. */
export const MARKETING_RIGHT_SIZE_CODES = [
  "no-destinations", "duplicate-destination", "no-ceiling",
  "above-right-size", "missing-dimension", "format-not-allowed",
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

function merge(ceilings: P[]): P {
  const out: P = { format: ceilings[0]!.format };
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
  const formats = ceilings.flatMap((c) => [c.format,
    ...(c.allowedFormats ?? [])]);
  out.allowedFormats = [...new Set(formats)];
  return out;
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
    cuts.push({ ...d, profile });
  }
  return { ok: true, rightSize: merge(cuts.map((c) => c.profile)), cuts };
}

/** Whether a job's asked profile is within the right size. */
export function marketingFitsProfile(asked: P, rightSize: P):
  { ok: true } | (Refused & { dimension: string }) {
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
