// The life of one approved piece of media in the library, as Sync
// moves it: published everywhere it was scheduled for, it leaves the
// library and its preview goes; its full file goes after the period
// the operator sets; a client who has left, or a platform's own
// retention rule, brings the day forward. The periods are read from
// the operator's settings and the options, never held here. A change
// is made only if the contract's own schema accepts the result.
import {
  MarketingMediaAsset, type MarketingPost,
} from "@payroll/contract";
import { syncAddDays } from "./sync-time";

type Asset = MarketingMediaAsset;

/** The facts a step needs, read once for the sweep. */
export type MarketingAssetFacts = {
  today: string; masterKeptDays: number;
  /** The posts of the client, by id. */
  posts: Map<string, MarketingPost>;
  /** The day a client's files go, when the client has left. */
  leftRemoveOn?: string | undefined;
  /** The shortest retention (days) a platform states, by platform. */
  retention: Map<string, number>;
};

/** What a step made of an asset. */
export type MarketingAssetStep = {
  asset: Asset; changed: boolean; removeRefs: string[];
};

const day = (instant: string) => instant.slice(0, 10);

/** The posts of an asset's destinations, if every destination has a
 * public post of its platform. */
function livePosts(a: Asset, f: MarketingAssetFacts) {
  const posts = a.usedIn.map((id) => f.posts.get(id));
  if (a.destinations.length === 0 || posts.length === 0) return null;
  const ok = a.destinations.every((d) => d.platformPostId
    || posts.some((p) => p?.platform === d.platform
      && p.state === "public" && p.platformPostId));
  return ok ? posts as MarketingPost[] : null;
}

/** Published everywhere: out of the library, the preview to go. */
function publish(a: Asset, f: MarketingAssetFacts): MarketingAssetStep {
  const live = a.state === "scheduled" ? livePosts(a, f) : null;
  if (!live) return { asset: a, changed: false, removeRefs: [] };
  const destinations = a.destinations.map((d) => {
    const post = live.find((p) => p?.platform === d.platform
      && p.state === "public");
    return d.platformPostId ? d : { ...d,
      platformPostId: post?.platformPostId ?? "",
      publishedOn: post ? day(post.dueAt) : f.today };
  });
  const last = destinations.map((d) => d.publishedOn ?? f.today).sort()
    .pop() as string;
  const { preview, ...rest } = a;
  const next = MarketingMediaAsset.safeParse({ ...rest, destinations,
    state: "published", inLibrary: false,
    masterKeptUntil: syncAddDays(last, f.masterKeptDays) });
  return next.success ? { asset: next.data, changed: true,
    removeRefs: preview ? [preview.file] : [] }
    : { asset: a, changed: false, removeRefs: [] };
}

/** The day the platforms' retention brings, or the client's leaving. */
function bring(a: Asset, f: MarketingAssetFacts): Asset {
  if (a.state !== "published" || a.removeBy) return a;
  const last = a.destinations.map((d) => d.publishedOn ?? "").sort().pop();
  const days = a.destinations.map((d) => f.retention.get(d.platform))
    .filter((n): n is number => n !== undefined);
  const dates: { date: string; reason: "client-left"
    | "platform-retention-rule" }[] = [];
  if (f.leftRemoveOn) {
    dates.push({ date: f.leftRemoveOn, reason: "client-left" });
  }
  if (days.length > 0 && last) {
    dates.push({ date: syncAddDays(last, Math.min(...days)),
      reason: "platform-retention-rule" });
  }
  const first = dates.sort((x, y) => x.date.localeCompare(y.date))[0];
  return first ? { ...a, removeBy: first } : a;
}

/** Whether the full file is to go today. */
function masterDue(a: Asset, f: MarketingAssetFacts): boolean {
  if (a.inLibrary || !a.master || a.state === "approved") return false;
  const by = a.removeBy?.date;
  return (a.masterKeptUntil !== undefined && a.masterKeptUntil <= f.today)
    || (by !== undefined && by <= f.today);
}

/** The full file and the files made for each place go. */
function removeMaster(a: Asset, f: MarketingAssetFacts): MarketingAssetStep {
  const { master, ...rest } = a;
  const refs = [master as string, ...a.destinations.map((d) => d.file)];
  const keptUntil = a.masterKeptUntil && a.masterKeptUntil <= f.today
    ? a.masterKeptUntil : f.today;
  const next = MarketingMediaAsset.safeParse({ ...rest,
    masterDeletedOn: f.today, masterKeptUntil: keptUntil });
  return next.success ? { asset: next.data, changed: true,
    removeRefs: refs } : { asset: a, changed: false, removeRefs: [] };
}

/** One asset's step: out of the library, brought forward, removed. */
export function syncAssetStep(a: Asset, f: MarketingAssetFacts):
  MarketingAssetStep {
  const pub = publish(a, f);
  const brought = bring(pub.asset, f);
  const changed = pub.changed || brought !== pub.asset;
  if (!masterDue(brought, f)) return { asset: brought, changed,
    removeRefs: pub.removeRefs };
  const gone = removeMaster(brought, f);
  return { asset: gone.asset, changed: changed || gone.changed,
    removeRefs: [...pub.removeRefs, ...gone.removeRefs] };
}
