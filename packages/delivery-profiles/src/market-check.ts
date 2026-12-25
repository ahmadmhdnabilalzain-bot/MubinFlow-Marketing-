// The checker for the display profiles: the first set's checker, with
// the age of a row read from both sets of pages.
import {
  checkMeasured, type CheckOptions, type CheckResult, type Staleness,
} from "./check";
import { measureFile, type Measured } from "./measure";
import { ALL_SOURCES, type ExtraProfile } from "./market-core";
import type { DeliveryProfile } from "./types";

const DAY = 86_400_000;

/** The oldest day any figure of a row was read, from both sets. */
export function extraReadOn(p: ExtraProfile): string {
  const days = Object.values(p.facts).map((x) =>
    x.src ? ALL_SOURCES[x.src]?.readOn : x.on).filter(
    (d): d is string => d !== undefined);
  return days.sort()[0] ?? "1970-01-01";
}

export function extraStaleness(p: ExtraProfile, o: CheckOptions = {}):
Staleness | null {
  const now = o.now ?? new Date().toISOString().slice(0, 10);
  const max = o.maxAgeDays ?? (p.paid ? 90 : 180);
  const on = extraReadOn(p);
  const age = Math.floor((Date.parse(now) - Date.parse(on)) / DAY);
  if (age <= max) return null;
  return { readOn: on, ageDays: age, maxAgeDays: max,
    message: `the profile ${p.id} was read on ${on}, ${age} days ago; `
    + `read the platform's pages again (the limit is ${max} days)` };
}

/** Holds measured facts against a display row. */
export function checkExtraMeasured(m: Measured, p: ExtraProfile,
  o: CheckOptions = {}): CheckResult {
  return { ...checkMeasured(m, p as unknown as DeliveryProfile, o),
    stale: extraStaleness(p, o) };
}

/** Measures a file and holds it against a display row. */
export async function checkExtraFile(file: string, p: ExtraProfile,
  o: CheckOptions = {}): Promise<CheckResult> {
  return checkExtraMeasured(await measureFile(file), p, o);
}
