// Two holds that are checks, not trust. A plan with a money figure the
// agency assumed or the client has not given is shown as provisional
// and is never released to the client as final until each figure is
// confirmed or replaced. A document built on brand guidelines is held
// until a brand guidelines document exists.
import type { MarketingArtifactId } from "@payroll/contract";
import type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

/** What this reads of a live document. */
export type FigureDoc = {
  artifact: MarketingArtifactId; version: number;
  period?: string | undefined; key?: string | undefined;
  /** Paths of the assumed or not-known figures still open in the body
   * (`marketingUnconfirmedFigures` of the contract lists them). */
  figures?: readonly string[] | undefined;
  /** The documents it says it is built from. */
  builtFrom?: readonly { artifact: string; version: number }[] | undefined;
};

/** The inputs a document must already exist for, by name. */
export const MARKETING_MUST_EXIST: readonly MarketingArtifactId[] =
  ["brand-guidelines"];

const FINAL: readonly string[] = ["release", "client-approve"];
const same = (s: MarketingStep, d: FigureDoc) =>
  d.artifact === s.artifact && d.version === s.version
  && d.period === s.period && d.key === s.key;

function held(s: MarketingStep, fields: string[], why: string):
  MarketingBlocked {
  return { artifact: s.artifact, version: s.version,
    ...(s.period === undefined ? {} : { period: s.period }),
    ...(s.key === undefined ? {} : { key: s.key }), fields, why };
}

/** The named inputs a document is built from that do not exist yet. */
export function marketingMissingInputs(doc: FigureDoc,
  all: readonly { artifact: string; version: number }[]): string[] {
  return (doc.builtFrom ?? [])
    .filter((r) => MARKETING_MUST_EXIST.includes(
      r.artifact as MarketingArtifactId))
    .filter((r) => !all.some((a) => a.artifact === r.artifact
      && a.version === r.version))
    .map((r) => r.artifact);
}

/** Each step, kept or held: the final moves of a plan with an open
 * figure, and every move of a document whose named input is missing. */
export function marketingHoldFigures(steps: readonly MarketingStep[],
  live: readonly FigureDoc[],
  all: readonly { artifact: string; version: number }[]):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const out: MarketingStep[] = [];
  const blocked: MarketingBlocked[] = [];
  for (const s of steps) {
    const doc = live.find((d) => same(s, d));
    const missing = doc ? marketingMissingInputs(doc, all) : [];
    const open = doc?.figures ?? [];
    if (missing.length > 0) {
      blocked.push(held(s, [], "It is built on " + missing.join(", ")
        + ", which does not exist yet: it waits until it does."));
    } else if (open.length > 0 && FINAL.includes(s.kind)) {
      blocked.push(held(s, [...open], "Provisional: "
        + `${open.length} money figure(s) are assumed or not known `
        + `(${open.slice(0, 3).join(", ")}). It is not released as final `
        + "until the client confirms or replaces each."));
    } else out.push(s);
  }
  return { steps: out, blocked };
}
