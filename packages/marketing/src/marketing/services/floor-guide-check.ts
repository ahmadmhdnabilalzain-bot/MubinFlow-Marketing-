// The checker reads less (LEDGER 4mq): each guideline is checked against
// the study of the sites it cites and nothing else. A guideline and a
// site it cites make one item ("does this site's study back this
// sentence?"); the items are grouped by site, and the sites are packed
// into batches of about 60,000 characters of their own sections. So
// every cited section is read once, whatever the number of guidelines
// that cite it, and a guideline is good when every item of it is. A
// round back reads only the guidelines that changed.
import type {
  MarketingFloorDraft, MarketingFloorGuideline,
} from "@payroll/contract";
import { floorNoArabic } from "./floor-guide-prompts";
import type { FloorVerdict } from "./floor-guide-prompts";
import {
  marketingFloorSections, type MarketingFloorStudy,
} from "./floor-guide-study";

/** A batch is packed to about this many characters of site sections. */
export const MARKETING_FLOOR_CHECK_BATCH_CHARS = 60_000;

/** One question of the checker: a guideline and one site it cites. */
export type FloorCheckItem = { id: string; guideline: string;
  site: string; sentence: string; point: string; check: string };
export type FloorCheckBatch = { name: string; items: FloorCheckItem[];
  data: string; sites: { id: string; sector: string; name: string }[] };

const same = (g: MarketingFloorGuideline,
  known: ReadonlyMap<string, string>) => known.get(g.id) === JSON.stringify(g);

/** The guidelines of a draft, general first. */
export const floorAllGuidelines = (d: MarketingFloorDraft) =>
  [...d.general, ...d.sectors.flatMap((x) => x.guidelines)];

/** The batches that check `d`, leaving out the guidelines already found
 * good as they stand (`known`: id to the JSON that was found good). */
export function floorCheckBatches(s: MarketingFloorStudy,
  d: MarketingFloorDraft, known: ReadonlyMap<string, string> = new Map(),
  max: number = MARKETING_FLOOR_CHECK_BATCH_CHARS): FloorCheckBatch[] {
  const text = new Map(s.files.flatMap((f) => [...marketingFloorSections(f)]));
  const items = floorAllGuidelines(d).filter((g) => !same(g, known))
    .flatMap((g) => g.sites.map((site) => ({ id: `${g.id}@${site}`,
      guideline: g.id, site, sentence: g.sentence, point: g.point,
      check: g.check })));
  const out: FloorCheckBatch[] = [];
  let cur: { sites: Set<string>; chars: number } | null = null;
  for (const site of s.sites.map((x) => x.id)) {
    const mine = items.filter((i) => i.site === site);
    if (mine.length === 0) continue;
    const size = text.get(site)?.length ?? 0;
    if (cur === null || cur.chars + size > max) {
      cur = { sites: new Set(), chars: 0 };
      out.push({ name: `batch ${out.length + 1}`, items: [], data: "",
        sites: [] });
    }
    const b = out.at(-1) as FloorCheckBatch;
    cur.sites.add(site);
    cur.chars += size;
    b.items.push(...mine);
    b.sites.push(...s.sites.filter((x) => x.id === site));
    b.data += `${b.data === "" ? "" : "\n\n"}===== SITE SECTION ${site} `
      + `=====\n${floorNoArabic(text.get(site) ?? "")}`;
  }
  return out;
}

/** The verdict on each guideline from the verdicts on its items: good
 * when every item is, else refused with the sites' reasons. */
export function floorFoldVerdicts(items: FloorVerdict[]): FloorVerdict[] {
  const by = new Map<string, FloorVerdict[]>();
  for (const v of items) {
    const g = v.id.split("@")[0] as string;
    by.set(g, [...(by.get(g) ?? []), v]);
  }
  return [...by].map(([id, vs]) => {
    const bad = vs.filter((v) => !v.ok);
    return { id, ok: bad.length === 0, why: bad.map((v) => `${v.id.split(
      "@")[1]}: ${v.why}`).join("; ") };
  });
}
