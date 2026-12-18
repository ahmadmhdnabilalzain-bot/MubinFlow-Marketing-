// The fixed facts of a concept are filled by code, not written by the
// model (mistakes am-11, am-12): the kept logo by ground, the kept brand
// colours as the whole palette and, when the order records the
// products, the suite's live, next and coming names. A seat that gets
// one wrong or leaves it out is no longer dropped for it; the gate
// stays as a backstop.
import {
  marketingLogoForGround, type MarketingBrandKept,
  type MarketingCouncilInput,
} from "@payroll/contract";
import { listMax } from "./council-limits";

const HEX = /^#?([0-9A-Fa-f]{6})$/;
const PALETTE_MAX = listMax("palette");
const PALETTE_MIN = 2;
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

const hexes = (palette: unknown): string[] =>
  (Array.isArray(palette) ? palette : []).flatMap((c) => {
    const m = typeof c === "string" ? HEX.exec(c.trim()) : null;
    return m ? [m[1]!.toUpperCase()] : [];
  });

/** The palette is exactly the kept colours (am-12): the model's own
 * colours that are kept stay in its order, a missing kept colour is
 * added after them, and any colour the model added is left out (but
 * for a brand of one colour, see below). */
export function keepColours(palette: unknown, kept: readonly string[]):
  string[] {
  const must = [...new Set(kept.map((c) => c.toUpperCase()))];
  const ordered = [...new Set(hexes(palette))].filter((c) =>
    must.includes(c));
  const out = [...ordered, ...must.filter((c) => !ordered.includes(c))];
  // a palette holds at least PALETTE_MIN colours: only when the kept
  // ones are fewer, the model's own colours fill up to the minimum
  const fill = [...new Set(hexes(palette))].filter((c) => !out.includes(c));
  return [...out, ...fill.slice(0, Math.max(0, PALETTE_MIN - out.length))]
    .slice(0, PALETTE_MAX);
}

/** The concept's ground: a stated ground or background colour, else the
 * first colour of the palette as the model gave it. */
export function groundOf(c: Record<string, unknown>): string | undefined {
  for (const k of ["ground", "background"]) {
    const g = hexes([c[k]])[0];
    if (g) return g;
  }
  return hexes(c["palette"])[0];
}

/** Sets the fixed facts on one concept as the model wrote it, before
 * the shape is read. Anything that is not an object is left alone. */
export function fillFacts(concept: unknown, i: MarketingCouncilInput,
  kept: MarketingBrandKept): void {
  if (typeof concept !== "object" || concept === null) return;
  const c = concept as Record<string, unknown>;
  const logo = typeof c["logo"] === "string" ? c["logo"] : undefined;
  c["logo"] = marketingLogoForGround(kept, groundOf(c), logo);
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
