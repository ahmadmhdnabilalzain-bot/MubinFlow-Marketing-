// The files one order exported for a slot's platform, for its post:
// never another order's (piece-work.ts).
import type { MarketingPost, MarketingStoredDocument }
  from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPieceIdOf } from "./piece-id";
import { marketingKeyWorks, marketingPieceKeyIn, marketingSlotKey,
  marketingWorkTag } from "./piece-work";
import { marketingActsOf } from "./records-act";

type Doc = MarketingStoredDocument;

type Files = { media: string[]; unknown: boolean;
  classes: NonNullable<MarketingPost["rateClass"]>[];
  holds: NonNullable<MarketingPost["holds"]> };

/** The files this order exported for a platform, and the frame-rate
 * classes their exports named. `strangers`: an export under the plain
 * piece that names no order, made after another order named the id. */
export async function marketingPostFiles(s: MarketingStoreOps, client: string,
  slot: { id: string; platform: string }, cal: Doc, many: boolean,
  version: number): Promise<Files & { strangers: boolean }> {
  const key = marketingSlotKey(slot.id);
  const mine_ = await marketingPieceKeyIn(s, client, key, cal);
  const piece = marketingPieceIdOf(client, mine_, "slot");
  const [, second] = mine_ === key
    ? await marketingKeyWorks(s, client, key) : [];
  const all = (await marketingActsOf(s, client, piece)).filter((a) =>
    (a.act === "export" || a.act === "export-picture")
    && a.outcome === "done" && a.file !== undefined
    && a.profile?.startsWith(`${slot.platform}.`)
    && (a.work === undefined || a.work === marketingWorkTag(cal)));
  const theirs = (a: { work?: string | undefined; at: string }) =>
    a.work === undefined && second !== undefined
    && a.at.slice(0, 10) > second.date;
  const strangers = all.some(theirs);
  const acts = all.filter((a) => !theirs(a)).sort((a, b) => a.n - b.n);
  // only a file known to be made from this version goes with it
  const unknown = acts.some((a) => a.docVersion === undefined);
  const mine = acts.filter((a) => a.docVersion === version);
  const files = [...new Set(mine.map((a) => a.file!))];
  const media = many ? files : files.slice(-1);
  const classes = media.flatMap((f) =>
    mine.filter((a) => a.file === f).at(-1)?.rateClass ?? []);
  const holds = Object.fromEntries(media.flatMap((f) => {
    const h = mine.filter((a) => a.file === f).at(-1)?.holds;
    return h ? [[f, h]] : [];
  }));
  return { media, classes: [...new Set(classes)], holds, unknown,
    strangers };
}

export const MARKETING_OTHERS =
  "another order's work shares this slot's number, so ";

export const MARKETING_UNKNOWN = " from a version on record";
