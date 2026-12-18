// A route table per job: the model, the route to it, the unit price
// and the day that price was read, built from the price modules (read,
// never edited). `cheapestRoute` picks the cheapest route to the model
// chosen, and flags a host estimate above the dated list price. A
// Higgsfield "from" row is a floor, so it is marked and the verdict on
// it says so. Client work never sees a barred row (`clientWorkGuard`).
import type { PriceRow, PriceTable } from "./prices";
import { GOOGLE_CURRENT_PRICES, NB3_IMAGE_TOKENS }
  from "./prices-google-current";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import { clientWorkGuard } from "./route-guard";

export type Job = "film-from-words" | "film-from-still"
  | "picture-from-words";

/** One route to one model for one job. */
export type RouteRow = {
  job: Job;
  model: string;
  /** Where the money goes: `fal` or `higgsfield`. */
  route: string;
  row: string;
  size: string;
  /** Millionths of a dollar for one `unit`. */
  micros: number;
  unit: string;
  /** The day the price table was read. */
  readAt: string;
  /** The figure is a starting rate, not a quote. */
  floor: boolean;
  source: string;
};

type Def = { job: Job; model: string; table: PriceTable; row: string;
  size: string; micros?: number | undefined };
const hf = (job: Job, model: string, row: string, size: string): Def =>
  ({ job, model, table: HIGGSFIELD_PRICES, row, size });
const HW = "alibaba/happy-wan";

// The routes held (LEDGER 4pa, 4pc): Muse Video 2.0 at 720p; Happy Wan
// at 480p, 720p and 1080p (480p is held so the table shows it and
// `clientWorkGuard` bars it, 4db); Nano Banana 3 at 1K, priced from
// its image tokens.
const W: Job = "film-from-words";
const S: Job = "film-from-still";
const DEFS: readonly Def[] = [
  { job: "picture-from-words", model: "Nano Banana 3",
    table: GOOGLE_CURRENT_PRICES, row: "nano-banana-3:out-image",
    size: "1K", micros: 30 * NB3_IMAGE_TOKENS["1K"] },
  hf(W, "Muse Video 2.0", "muse_video_2_0@720p", "720p"),
  hf(W, "Happy Wan", `${HW}/text-to-video@480p`, "480p"),
  hf(W, "Happy Wan", `${HW}/text-to-video@720p`, "720p"),
  hf(W, "Happy Wan", `${HW}/text-to-video@1080p`, "1080p"),
  hf(S, "Happy Wan", `${HW}/image-to-video@480p`, "480p"),
  hf(S, "Happy Wan", `${HW}/image-to-video@720p`, "720p"),
  hf(S, "Happy Wan", `${HW}/image-to-video@1080p`, "1080p"),
];

function build(d: Def): RouteRow {
  const r: PriceRow | undefined = d.table.rows[d.row];
  if (!r) throw new Error(`route table: no price row ${d.row}`);
  return { job: d.job, model: d.model, route: d.table.provider,
    row: d.row, size: d.size, micros: d.micros ?? r.micros, unit: r.unit,
    readAt: d.table.readAt, floor: r.floor === true, source: r.source };
}

/** Every route held, as priced on the day each table was read. */
export function routeTable(): RouteRow[] {
  return DEFS.map(build);
}

export type RouteChoice = {
  best: RouteRow;
  /** Every route to the model, cheapest first. */
  ranked: RouteRow[];
  /** Words for the plan: a floor price, a host estimate over list. */
  warnings: string[];
};

/** The cheapest route to `model` for `job`, client work by default.
 * `hostEstimates` maps a row key to the host's estimate in micros of
 * one unit; one above the dated list price is flagged. Returns
 * undefined when no allowed route exists. */
export function cheapestRoute(job: Job, model: string,
  hostEstimates: Readonly<Record<string, number>> = {},
  opts: { clientWork?: boolean; writtenAsk4k?: boolean;
    /** Rows to choose from; the held table when left out. */
    rows?: readonly RouteRow[] } = {}): RouteChoice | undefined {
  const client = opts.clientWork !== false;
  const ranked = [...(opts.rows ?? routeTable())]
    .filter((r) => r.job === job && r.model === model)
    .filter((r) => !client
      || clientWorkGuard(r, opts.writtenAsk4k) === undefined)
    .sort((a, b) => a.micros - b.micros);
  const best = ranked[0];
  if (!best) return undefined;
  const warnings: string[] = [];
  if (best.floor) warnings.push(`${best.route} ${best.row}: the list `
    + `figure is a floor, read ${best.readAt}; read the host estimate`);
  const est = hostEstimates[best.row];
  if (est !== undefined && est > best.micros) warnings.push(
    `${best.route} ${best.row}: the host estimate ${est} is above the `
    + `list price ${best.micros} read on ${best.readAt}; unproven until `
    + "the gap is logged");
  return { best, ranked, warnings };
}
