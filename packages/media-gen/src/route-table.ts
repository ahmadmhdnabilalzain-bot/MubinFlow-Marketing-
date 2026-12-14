// A route table per job: the model, the route to it, the unit price
// and the day that price was read, built from the price modules (read,
// never edited). `cheapestRoute` picks the cheapest route to the model
// chosen, and flags a host estimate above the dated list price. A
// Higgsfield "from" row is a floor, so it is marked and the verdict on
// it says so. Client work never sees a barred row (`clientWorkGuard`).
import type { PriceRow, PriceTable } from "./prices";
import { FAL_PRICES } from "./prices-fal";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import { RUNPOD_STUDIO_PRICES } from "./prices-runpod-studio";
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
const fal = (job: Job, model: string, row: string, size = "720p",
  micros?: number): Def =>
  ({ job, model, table: FAL_PRICES, row, size, micros });
const hf = (job: Job, model: string, row: string, size = "any"): Def =>
  ({ job, model, table: HIGGSFIELD_PRICES, row, size });

// fal Wan rows: the held 720p row, then 1080p and 480p at the prices in
// the row's note (fal catalogue, read 2026-12-11). The 480p row is held
// so the table shows it and `clientWorkGuard` bars it (ledger 4db).
function wan(job: Job, model: string, row: string,
  [p1080, p480]: [number, number]): Def[] {
  return [fal(job, model, row, "720p"),
    fal(job, model, row, "1080p", p1080),
    fal(job, model, row, "480p", p480), hf(job, model, row)];
}

// Our own RunPod worker: a picture from words, 1024 px, one second
// of GPU a unit (the seconds per picture are the host's measured
// ceiling, so the unit price here is per second).
const studio = (): Def => ({ job: "picture-from-words",
  model: "Z-Image-Turbo", table: RUNPOD_STUDIO_PRICES,
  row: "serverless:gpu-24gb-pro-second", size: "1024" });

const W: Job = "film-from-words";
const S: Job = "film-from-still";
const DEFS: readonly Def[] = [
  studio(),
  hf(W, "Seedance 2.5", "bytedance/seedance-2.5/text-to-video"),
  hf(S, "Seedance 2.5", "bytedance/seedance-2.5/image-to-video"),
  fal(S, "Seedance 2.5", "bytedance/seedance-2.5/image-to-video"),
  hf(W, "Seedance 2.0", "bytedance/seedance-2.0/text-to-video"),
  fal(W, "Seedance 2.0", "bytedance/seedance-2.0/text-to-video"),
  hf(W, "Happy Wan", "alibaba/happy-wan/text-to-video"),
  fal(W, "Happy Wan", "alibaba/happy-wan/text-to-video"),
  fal(W, "MiniMax H3 Max", "minimax/h3-max/text-to-video", "768p"),
  fal(W, "Kling 3.0 Pro", "fal-ai/kling-video/v3/pro/text-to-video"),
  ...wan(W, "Wan 3.0", "alibaba/wan-3.0/text-to-video", [200_000, 50_000]),
  ...wan(S, "Wan 3.0", "alibaba/wan-3.0/image-to-video", [200_000, 50_000]),
  ...wan(W, "Wan 3.0 Prime", "alibaba/wan-3.0-prime/text-to-video",
    [280_000, 68_000]),
  ...wan(S, "Wan 3.0 Prime", "alibaba/wan-3.0-prime/image-to-video",
    [280_000, 68_000]),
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
