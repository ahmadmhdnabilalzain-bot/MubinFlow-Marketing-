// The tablet width of a check (never-list item L8): the bar's own
// layout results, read at the widths from 768 up to 1023, as one
// check named "tablet layout". A sideways scroll or a first frame
// covered past the limit at a tablet width fails it.
import { SIDEWAYS } from "../../contract/src/site-widths.mjs";
import type { BarResult } from "./bar/index.mjs";
import type { CheckItem } from "./types";

export const TABLET_MIN = 768;
export const TABLET_MAX = 1023;
export const TABLET_CHECK = "tablet layout";
export const TABLET_NEVER: readonly string[] = ["L8"];

export type Tag = "phone" | "tablet" | "desktop";

export const tagOf = (w: number): Tag =>
  w < TABLET_MIN || w === SIDEWAYS ? "phone"
    : w <= TABLET_MAX ? "tablet" : "desktop";

export const isTablet = (w: number): boolean => tagOf(w) === "tablet";

/** The viewport tags of a set of widths, narrowest first. */
export function tagsOf(widths: readonly number[]): Tag[] {
  const all = new Set(widths.map(tagOf));
  return (["phone", "tablet", "desktop"] as const).filter((t) => all.has(t));
}

const OVERFLOW = /(\d+)px y=(-?\d+) \((\d+)>(\d+)\)/g;
const COVER = /(\d+)px: (\d+(?:\.\d+)?)%/g;
const LIMIT = /limit (\d+(?:\.\d+)?)%/;

function overflowAt(r: BarResult): { breaks: string[]; hidden: boolean } {
  if (r.status !== "FAIL") return { breaks: [], hidden: false };
  const seen = [...r.evidence.matchAll(OVERFLOW)];
  const count = Number(/^(\d+) of/.exec(r.evidence)?.[1] ?? seen.length);
  const breaks = seen.filter((m) => isTablet(Number(m[1])))
    .map((m) => `${m[1]}px sideways scroll at y=${m[2]} (${m[3]}>${m[4]})`);
  return { breaks, hidden: breaks.length === 0 && count > seen.length };
}

function coverAt(r: BarResult): string[] {
  const limit = Number(LIMIT.exec(r.evidence)?.[1] ?? 100);
  return [...r.evidence.matchAll(COVER)]
    .filter((m) => isTablet(Number(m[1])) && Number(m[2]) > limit)
    .map((m) => `${m[1]}px first frame covered ${m[2]}% (limit ${limit}%)`);
}

/** The tablet check from the bar's results at the widths asked. */
export function tabletItem(results: readonly BarResult[],
  widths: readonly number[]): CheckItem {
  const asked = [...new Set(widths)].filter(isTablet).sort((a, b) => a - b);
  const item = (status: CheckItem["status"], evidence: string): CheckItem =>
    ({ id: TABLET_CHECK, status, evidence: evidence.slice(0, 600),
      never: [...TABLET_NEVER] });
  if (asked.length === 0) {
    return item("INFO", `not run: no width from ${TABLET_MIN} to `
      + `${TABLET_MAX} px was asked`);
  }
  const at = `${asked.join(", ")}px`;
  const flow = overflowAt(results.find((r) => r.id === "overflow")
    ?? { id: "overflow", status: "PASS", evidence: "" });
  const first = results.find((r) => r.id === "first frame");
  const breaks = [...flow.breaks, ...first ? coverAt(first) : []];
  if (breaks.length > 0) {
    return item("FAIL", `layout breaks at ${at}: ${breaks.slice(0, 4)
      .join("; ")}`);
  }
  if (flow.hidden) {
    return item("FAIL", `the overflow list was cut before ${at}, so a `
      + "tablet break is not ruled out");
  }
  return item("PASS", `no layout break at ${at}: no sideways scroll, `
    + "first frame within its limit");
}

/** The check when a tablet width was asked, else a note saying so. */
export function tabletOf(results: readonly BarResult[],
  widths: readonly number[]): { checks: CheckItem[]; notes: string[] } {
  const item = tabletItem(results, widths);
  return item.status === "INFO"
    ? { checks: [], notes: [`${TABLET_CHECK}: ${item.evidence}`] }
    : { checks: [item], notes: [] };
}
