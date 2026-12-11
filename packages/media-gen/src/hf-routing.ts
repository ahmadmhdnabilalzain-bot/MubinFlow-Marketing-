// Routing as data: for each kind of job, an ordered list of models,
// each with its reason and its source. The first row whose model the
// interface serves and whose price is fresh is taken; a request may
// name a model instead. Every row below rests on a public ranking or
// a provider page read on 2026-12-06 and is marked "ranking, not yet
// our own test": the rankings test no Arabic, no kept product and no
// kept character (docs/research/s4-se-film.md, s4-sb-leaders.md). A
// bench run (`scripts/bench.ts`) is what turns a row into "own test".
import { chooseForShot, type ShotNeedIn, type SwapRecord }
  from "./catalogue-switch";
import { hfModel } from "./hf-catalogue";
import type { HfJob, HfRouteRow, HfSource } from "./hf-types";
import { whyNot } from "./higgsfield-plan";
import { priceAgeDays } from "./prices";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";

const D = "2026-12-06";
const AA_IMG: HfSource = { kind: "ranking", readOn: D,
  name: "Artificial Analysis text-to-image arena" };
const AA_VID: HfSource = { kind: "ranking", readOn: D,
  name: "Artificial Analysis text-to-video arena" };
const AA_I2V: HfSource = { kind: "ranking", readOn: D,
  name: "Artificial Analysis image-to-video arena" };
const PAGE: HfSource = { kind: "page", readOn: D, name: "Higgsfield "
  + "model pages (https://docs.higgsfield.ai/docs/models/)" };
const R = "ranking, not yet our own test" as const;
const row = (model: string, why: string, source: HfSource): HfRouteRow =>
  ({ model, why, source, status: R });
const GONE = (n: string) => `not-served:${n}`;

const SUNBURST = row("marketing-studio/image/sunburst", "its name is the "
  + "2.5 Sunburst that ranks 2nd to 4th (Elo 1228) on the picture board; "
  + "its page does not say it is GPT Image", AA_IMG);
const FLARE = row("marketing-studio/image/flare", "Ads Studio's page "
  + "names GPT Image 2.5 Flare as its renderer; this endpoint's page "
  + "does not say so", PAGE);
const G26 = row(GONE("GPT Image 2.6 Sunburst"), "leads the picture board "
  + "(Elo 1266); not served by the interface", AA_IMG);
const NB = row(GONE("Nano Banana 2.1"), "the board's Elo 1172; not "
  + "served by the interface", AA_IMG);
const PICS = [G26, SUNBURST, FLARE, NB];

const WAN_T = row("alibaba/wan-3.0/text-to-video", "first on the text-to-"
  + "film board (Elo 1172)", AA_VID);
const H3_T = row("minimax/h3/text-to-video", "third on the text-to-film "
  + "board (Elo 1163); the console shows no rate for it", AA_VID);
const SD_T = row("bytedance/seedance-2.5/text-to-video", "fifth on the "
  + "text-to-film board (Elo 1151)", AA_VID);
const SD_I = row("bytedance/seedance-2.5/image-to-video", "first on the "
  + "image-to-film board (Elo 1162)", AA_I2V);
const H3_I = row("minimax/h3/image-to-video", "seventh on the image-to-"
  + "film board (Elo 1136); the console shows no rate for it", AA_I2V);
const WAN_I = row("alibaba/wan-3.0/image-to-video", "16th on the image-"
  + "to-film board (Elo 1113)", AA_I2V);
const SD_R = row("bytedance/seedance-2.5/reference-to-video", "its page "
  + "takes up to 30 reference pictures", PAGE);
const WAN_R = row("alibaba/wan-3.0/reference-to-video", "its page takes "
  + "up to 10 reference pictures", PAGE);

/** The table. `never` says why a kind of job is not asked of a model. */
export const HF_ROUTES: Record<HfJob, { never?: string;
  rows: HfRouteRow[] }> = {
  "product-alone": { rows: PICS },
  "product-in-scene": { rows: PICS },
  "people": { rows: PICS },
  "food": { rows: PICS },
  "interior": { rows: PICS },
  "character-across-shots": { rows: [SD_R, WAN_R] },
  "words-on-picture": { never: "words, logos and Arabic lettering are "
    + "never asked of a model: the template renderer lays them on",
  rows: [] },
  "film-from-still": { rows: [SD_I, H3_I, WAN_I] },
  "film-from-words": { rows: [WAN_T, H3_T, SD_T] },
  "speaking-to-camera": { never: "no workflow of this kind is served "
    + "by the interface (the pages for developers list none)",
  rows: [] },
};

export type Chosen = { ok: true; row?: HfRouteRow; model: string }
  | { ok: false; message: string };

/** Whether a model can be made and priced now. */
function usable(r: MarketingMediaRequest, id: string, now: string,
  maxAge: number): string | null {
  const bad = whyNot({ ...r, model: id });
  if (bad || !hfModel(id)) return bad ?? `${id} is not served`;
  if (!HIGGSFIELD_PRICES.rows[id]) return `no rate is shown for ${id}`;
  const age = priceAgeDays(HIGGSFIELD_PRICES, now);
  return age > maxAge ? `the price table is ${age} days old` : null;
}

/** The model for a job: the one named, or the first row that is
 * served, priced and fresh. */
export function chooseHiggsfield(job: HfJob | undefined,
  r: MarketingMediaRequest, o: { now: string; maxAgeDays: number;
    named?: string }): Chosen {
  if (o.named) {
    const why = usable(r, o.named, o.now, o.maxAgeDays);
    return why ? { ok: false, message: why }
      : { ok: true, model: o.named };
  }
  const t = job && HF_ROUTES[job];
  if (!t) return { ok: false, message: "a routed request names its job" };
  if (t.never) return { ok: false, message: t.never };
  const skipped: string[] = [];
  for (const x of t.rows) {
    const why = usable(r, x.model, o.now, o.maxAgeDays);
    if (!why) return { ok: true, row: x, model: x.model };
    skipped.push(`${x.model}: ${why}`);
  }
  return { ok: false, message: `no model is usable for ${job} now (${
    skipped.join("; ") || "no row"})` };
}

export type ShotModels = { ok: true; models: Record<string, string>;
  swaps: SwapRecord[] } | { ok: false; message: string; shot: string };

/** Chooses a model for every shot of a film before any spend (CB44).
 * A swap is kept as a record; the first shot with no fit stops the
 * film and is named. */
export function chooseShotModels(needs: ShotNeedIn[],
  estimate: (shot: string, model: string) => number | null): ShotModels {
  const models: Record<string, string> = {}; const swaps: SwapRecord[] = [];
  for (const n of needs) {
    const c = chooseForShot(n, (m) => estimate(n.shot, m));
    if (!c.ok) return { ok: false, shot: c.shot, message: c.message };
    models[c.shot] = c.model;
    if (c.swap) swaps.push(c.swap);
  }
  return { ok: true, models, swaps };
}
