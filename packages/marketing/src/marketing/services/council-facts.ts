// The fixed facts of a concept are filled by code, not written by the
// model (mistake am-11): the kept logo, the kept brand colours in the
// palette and, when the order records the products, the suite's live, next
// and coming names. A seat that gets one wrong or leaves it out is no
// longer dropped for it; the gate stays as a backstop.
import {
  marketingLogoKept, type MarketingBrandKept, type MarketingCouncilInput,
} from "@payroll/contract";
import { listMax } from "./council-limits";

const HEX = /^#?([0-9A-Fa-f]{6})$/;
const PALETTE_MAX = listMax("palette");
const LIVE_MAX = listMax("suite.live");
const COMING_MAX = listMax("suite.coming");

export type SuiteRecord = { live: string[]; next: string[];
  coming: string[]; comingCount?: number };

/** The suite as the order records it, or null when it holds none: the
 * signed brief's record (live, not yet live, coming), else the family
 * of its product lines. Code never invents a name. */
export function suiteRecord(i: MarketingCouncilInput): SuiteRecord | null {
  if (i.suiteRecord) {
    const { live, next, coming, comingCount } = i.suiteRecord;
    return { live, next, coming,
      ...(comingCount === undefined ? {} : { comingCount }) };
  }
  const all = i.family?.products ?? [];
  const live = all.filter((p) => p.live).map((p) => p.name);
  const coming = all.filter((p) => !p.live).map((p) => p.name);
  return live.length >= 2 && live.length <= LIVE_MAX
    && coming.length <= COMING_MAX ? { live, next: [], coming } : null;
}

/** The palette with every kept colour in it: the model's own colours
 * stay in its order; a missing kept colour is added; past the most
 * colours a palette holds, the kept ones win. */
export function keepColours(palette: unknown, kept: readonly string[]):
  string[] {
  const mine = (Array.isArray(palette) ? palette : []).flatMap((c) => {
    const m = typeof c === "string" ? HEX.exec(c.trim()) : null;
    return m ? [m[1]!.toUpperCase()] : [];
  });
  const must = [...new Set(kept.map((c) => c.toUpperCase()))];
  const extra = [...new Set(mine)].filter((c) => !must.includes(c));
  const room = Math.max(0, PALETTE_MAX - must.length);
  const keep = new Set([...must, ...extra.slice(0, room)]);
  const ordered = [...new Set(mine)].filter((c) => keep.has(c));
  return [...ordered, ...must.filter((c) => !ordered.includes(c))];
}

/** Sets the fixed facts on one concept as the model wrote it, before
 * the shape is read. Anything that is not an object is left alone. */
export function fillFacts(concept: unknown, i: MarketingCouncilInput,
  kept: MarketingBrandKept): void {
  if (typeof concept !== "object" || concept === null) return;
  const c = concept as Record<string, unknown>;
  const logo = typeof c["logo"] === "string" ? c["logo"] : undefined;
  if (!marketingLogoKept(logo, kept)) c["logo"] = kept.logo;
  c["palette"] = keepColours(c["palette"], kept.colours);
  // ids only: one that is not an item of the core is left out, and a
  // list too long loses its tail; no words are cut
  if (Array.isArray(c["cites"])) {
    const max = listMax("cites");
    const ids = c["cites"].filter((x) => typeof x === "string"
      && i.core.ruleIds.includes(x));
    // none left: the gate drops the concept, as for any wrong fact
    c["cites"] = (ids.length > 0 ? ids : c["cites"]).slice(0, max);
  }
  const rec = suiteRecord(i);
  if (rec) {
    const s = c["suite"];
    const how = typeof s === "object" && s !== null
      ? (s as Record<string, unknown>)["how"] : undefined;
    c["suite"] = { live: rec.live, next: rec.next, coming: rec.coming,
      ...(rec.comingCount === undefined ? {}
        : { comingCount: rec.comingCount }),
      ...(how === undefined ? {} : { how }) };
  }
}
