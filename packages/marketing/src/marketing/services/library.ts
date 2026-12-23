// The client's library (LEDGER 4v): approved media not yet posted,
// each with its preview, piece, destination and due time, found by
// month, platform and kind. A piece posted everywhere it was made for,
// one never signed off and a rejected attempt are never listed.
import type {
  MarketingContentKind, MarketingMediaAsset, MarketingPlatformId,
  MarketingPost,
} from "@payroll/contract";
import { marketingGulfDay } from "./period-at";

/** What the client may narrow the library by. */
export type MarketingLibraryFilter = {
  /** YYYY-MM of the due time. */
  dueMonth?: string;
  platform?: MarketingPlatformId;
  kind?: MarketingContentKind;
};

/** One line of the library. */
export type MarketingLibraryEntry = {
  asset: string; piece: string; preview: string;
  destinations: { platform: MarketingPlatformId; placement: string }[];
  /** The earliest time a post using the asset is due; none yet: null. */
  due: string | null;
  kinds: MarketingContentKind[];
};

const usesFile = (p: MarketingPost, a: MarketingMediaAsset) =>
  a.destinations.some((d) => p.media.includes(d.file))
  || (a.master !== undefined && p.media.includes(a.master));

function lineOf(a: MarketingMediaAsset, posts: readonly MarketingPost[]):
  MarketingLibraryEntry {
  const mine = posts.filter((p) => usesFile(p, a));
  const dues = mine.map((p) => p.dueAt).sort();
  return { asset: a.id, piece: a.piece, preview: a.preview!.file,
    destinations: a.destinations.map((d) => ({ platform: d.platform,
      placement: d.placement })),
    due: dues[0] ?? null,
    kinds: [...new Set(mine.map((p) => p.kind))] };
}

function matches(e: MarketingLibraryEntry, f: MarketingLibraryFilter) {
  if (f.dueMonth !== undefined
    && !marketingGulfDay(e.due ?? "").startsWith(f.dueMonth)) {
    return false;
  }
  if (f.platform !== undefined
    && !e.destinations.some((d) => d.platform === f.platform)) return false;
  return f.kind === undefined || e.kinds.includes(f.kind);
}

/** What the client sees: signed-off, approved or scheduled assets that
 * are in the library and have a preview, soonest due first. */
export function marketingLibrary(
  assets: readonly MarketingMediaAsset[], posts: readonly MarketingPost[],
  filter: MarketingLibraryFilter = {},
): MarketingLibraryEntry[] {
  return assets
    .filter((a) => a.inLibrary && a.signOff !== undefined
      && a.preview !== undefined
      && (a.state === "approved" || a.state === "scheduled"))
    .map((a) => lineOf(a, posts))
    .filter((e) => matches(e, filter))
    .sort((x, y) => (x.due ?? "9").localeCompare(y.due ?? "9")
      || x.asset.localeCompare(y.asset));
}
