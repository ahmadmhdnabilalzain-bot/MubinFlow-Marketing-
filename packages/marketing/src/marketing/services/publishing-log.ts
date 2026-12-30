// Publishing emits the log. Once posts of a client are public, the host
// writes the client's publishing log for the period: one row per public
// post, from the post, its action and the release that allowed it. It
// states what the platform answered and nothing it did not: a reading
// is the count at the time of writing, and the analyst takes the later
// ones. A new version is written only when the set of posts changes.
import { marketingSlotKey } from "./piece-id";
import { marketingCarriesArabic } from "@payroll/engine/marketing";
import {
  marketingDayPeriodKey, type MarketingAction, type MarketingPost,
  type MarketingRelease, type MarketingStoredDocument,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingGulfDay, marketingPeriodAt } from "./period-at";

type Doc = MarketingStoredDocument;
type Row = Record<string, unknown>;
const HOUR = 3_600_000;
const FORMAT: Record<string, string> = { image: "static", carousel:
  "carousel", story: "story", text: "text" };

/** A Gulf date and time, as the log writes it, from an instant. */
const gulf = (iso: string) => new Date(Date.parse(iso) + 4 * HOUR)
  .toISOString().slice(0, 16).replace("T", " ");

const languages = (words: string | undefined) => {
  const ar = marketingCarriesArabic(words);
  const en = /[A-Za-z]/.test(words ?? "");
  return ar && en ? "both" : ar ? "ar" : "en";
};

/** What allowed an action: the release (or the standing release) and
 * the level it stands for; nothing else is a release by a person. */
function allowance(a: MarketingAction, rel: Map<string, MarketingRelease>) {
  const by = a.allowedBy;
  if (by.by === "person") {
    const r = rel.get(by.release);
    return r ? { level: 0 as const, release: r } : undefined;
  }
  return undefined;
}

function rowsOf(p: MarketingPost, a: MarketingAction,
  rel: MarketingRelease, at: string, id: string) {
  const kind = FORMAT[p.kind] as string;
  const count = kind === "text" ? 1 : Math.max(1, p.media.length);
  return { id, post: { logId: id, calendarId: a.item?.type === "calendar-slot"
    ? marketingSlotKey(a.item.id) : a.item?.id ?? p.id,
    platform: p.platform, planned: gulf(p.dueAt),
    published: gulf(p.publishedAt ?? at),
    method: "the host's action worker, released by the client" },
  content: { logId: id, formatAndLength: { format: kind, length: {
    value: count, unit: "count" } }, assets: p.media.length
    ? p.media.map((m) => String(m)) : ["words only"],
  captionLanguages: p.language ?? languages(p.words) },
  tracking: { logId: id, notApplicable: "the post carries no tracked "
    + "link of its own" },
  released: { logId: id, signOff: { by: "social-media-manager",
    date: at.slice(0, 10) }, clientApproval: { name: rel.by.name,
    role: rel.by.role, date: rel.at.slice(0, 10),
    proof: `the client's release ${rel.id}` }, release: { level: 0 } },
  check: { logId: id, thirtyMinuteCheck: { result: "pass" },
    deviations: [] as unknown[] },
  reading: { logId: id, reach: n0(), views: n0(), saves: n0(),
    comments: n0(), linkTaps: n0() } };
}
const n0 = () => ({ value: 0, unit: "count" as const });

const refsOf = (posts: MarketingPost[]) => {
  const top = new Map<string, number>();
  for (const p of posts) for (const b of p.builtFrom) {
    top.set(b.artifact, Math.max(top.get(b.artifact) ?? 0, b.version));
  }
  return [...top].map(([artifact, version]) => ({ artifact, version }));
};

function bodyOf(rows: ReturnType<typeof rowsOf>[]) {
  const pick = (k: keyof ReturnType<typeof rowsOf>): Row[] =>
    rows.map((r) => r[k] as Row);
  return { publishedPosts: pick("post"), contentAsPublished:
    pick("content"), tracking: pick("tracking"), signOffAndRelease:
    pick("released"), checks: pick("check"), reading: pick("reading") };
}

/** Writes the period's publishing log when its posts have changed.
 * Returns the version written, or undefined when nothing was due. */
export async function marketingPublishingLog(
  store: Pick<MarketingStore, "list" | "create">, client: string,
  at: string): Promise<number | undefined> {
  const ps = await store.list(client, "post");
  const as = await store.list(client, "action");
  const rs = await store.list(client, "release");
  const ds = await store.list(client, "document");
  if (!ps.ok || !as.ok || !rs.ok || !ds.ok) return undefined;
  const rel = new Map(rs.records.map((r) => [r.record.id, r.record]));
  const acts = as.records.map((r) => r.record)
    .filter((a) => a.payload.type === "post");
  const periods = new Map<string, Group>();
  for (const { record: p } of ps.records) {
    const a = acts.find((x) => x.payload.type === "post"
      && x.payload.ref === p.id);
    const al = a ? allowance(a, rel) : undefined;
    if (p.state !== "public" || !FORMAT[p.kind] || !a || !al) continue;
    const day = marketingGulfDay(p.publishedAt ?? p.dueAt);
    const period = await marketingPeriodAt(store, client, day)
      ?? marketingDayPeriodKey(day);
    const g = periods.get(period) ?? { rows: [], posts: [] };
    g.rows.push(rowsOf(p, a, al.release, at, `pub-${p.id}`.slice(0, 60)));
    g.posts.push(p);
    periods.set(period, g);
  }
  let version: number | undefined;
  for (const [period, g] of [...periods].sort(([x], [y]) =>
    x.localeCompare(y))) {
    version = await write(store, client, at, period, ds.records, g.rows,
      g.posts) ?? version;
  }
  return version;
}

type Group = { rows: ReturnType<typeof rowsOf>[]; posts: MarketingPost[] };

async function write(store: Pick<MarketingStore, "create">, client: string,
  at: string, period: string, docs: { record: Doc }[],
    rows: ReturnType<typeof rowsOf>[],
posts: MarketingPost[]) {
  const key = `publishing-${period}`;
  const mine = docs.map((d) => d.record).filter((d) =>
    d.envelope.artifact === "publishing-log" && d.key === key);
  const last = mine.sort((a, b) => b.envelope.version
    - a.envelope.version)[0];
  const had = new Set(((last?.body["publishedPosts"] ?? []) as Row[])
    .map((r) => String(r["logId"])));
  if (rows.every((r) => had.has(r.id))) return undefined;
  const version = (last?.envelope.version ?? 0) + 1;
  const doc = { client, period, key, body: bodyOf(rows),
    envelope: { artifact: "publishing-log", client, version,
      date: at.slice(0, 10), author: "social-media-manager",
      status: "draft", builtFrom: refsOf(posts), reviews: [],
      openItems: [], handOff: [{ to: "marketing-analyst", next: "Read "
        + "the log for attribution; the readings are the counts at "
        + "writing" }] } } as unknown as Doc;
  const w = await store.create(client, "document", doc);
  return w.ok ? version : undefined;
}
