// The five leaders of the client's field, in figures, in the research
// dossier (LEDGER 4ax): each figure must rest on a reading the host
// holds. The host recomputes it from the stored public readings with
// the engine's measures and refuses a figure that rests on none, or
// that is not the one the engine gives.
import {
  MARKETING_LEADERS_NOT_READ, MARKETING_LEADERS_OPEN_ITEM,
  MarketingPlatform, type MarketingArtifactSubmitInput,
  type MarketingPublicAccount, type MarketingPublicPost,
} from "@payroll/contract";
import { marketingMeasuresOf } from "@payroll/engine/marketing";
import { marketingPublicIsOff, type MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Known = number | { notKnown: string };
type Row = { name: string; reading: { platform: string; handle: string;
  since: string; until: string }; followers: Known; postsPerWeek: Known;
  byKind: { kind: string; perWeek: number }[]; engagementPercent: Known;
  best: { address: string }[] };

const day = (t: string) => t.slice(0, 10);
const num = (k: Known | undefined) => typeof k === "number" ? k : null;

/** The disagreement between a figure and the engine's, or null. */
function differs(what: string, said: Known, got: number | null,
  tol: number): string | null {
  const n = num(said);
  if (n === null) return got === null ? null
    : `${what} is written "not known" but the reading gives ${got}`;
  if (got === null) return `${what} is ${n} but the reading cannot give it`;
  return Math.abs(n - got) > tol
    ? `${what} is ${n} but the stored readings give ${got}` : null;
}

function problems(r: Row, accounts: readonly MarketingPublicAccount[],
  posts: readonly MarketingPublicPost[]): string | null {
  const { since, until } = r.reading;
  const m = marketingMeasuresOf({ since, until }, accounts.map((a) => ({
    readAt: a.readAt, followers: a.followers })), posts.map((p) => ({
    id: p.id, readAt: p.readAt, kind: p.kind, likes: p.likes,
    comments: p.comments, views: p.views, shares: p.shares,
    saves: p.saves })));
  const eng = m.engagement.median === null ? null
    : m.engagement.median * 100;
  const out = [differs("followers", r.followers, m.followers, 0),
    differs("posts a week", r.postsPerWeek, m.postsPerWeek.value, 0.06),
    differs("engagement", r.engagementPercent, eng, 0.06),
    ...r.byKind.map((k) => differs(`${k.kind} posts a week`, k.perWeek,
      m.postsPerWeekByKind[k.kind]?.value ?? null, 0.06)),
    ...r.best.filter((b) => !posts.some((p) => p.address === b.address))
      .map((b) => `the piece ${b.address} is not among the stored posts`)]
    .find((x) => x !== null);
  return out ?? null;
}

/** The platforms the client is on: the links it gave and the links it
 * made. */
export async function marketingPlatformsOf(env: MarketingToolEnv,
  tx: MarketingStoreOps) {
  const t = await tx.get(env.run.client, "intake", env.run.client);
  const c = await tx.list(env.run.client, "connection");
  return [...new Set([...(t.ok ? t.record.socialLinks.map((l) =>
    l.platform as string) : []), ...(c.ok ? c.records.map((r) =>
    r.record.platform as string) : [])])]
    .filter((p) => MarketingPlatform.safeParse(p).success);
}

/** Figures are required for a platform only where a source can read
 * public accounts now for this client; where none can, the dossier says
 * so for the platform, names the leaders found, and holds the open item
 * that brings the strategist back when a source can. */
async function sourceRule(env: MarketingToolEnv, tx: MarketingStoreOps,
  i: MarketingArtifactSubmitInput, L: any): Promise<string | null> {
  const rows: Row[] = L?.table ?? [];
  const lines: { platform: string }[] = L?.notRead ?? [];
  for (const p of await marketingPlatformsOf(env, tx)) {
    const now = await env.ports.publicFigures.can(env.run.client,
      p as never);
    const has = rows.some((r) => r.reading.platform === p);
    if (now && !has) return `a source can read ${p} now: read the `
      + "leaders with public_read and write their figures in the table";
    if (!now && !lines.some((x) => x.platform === p)) {
      return `no source reads ${p} now: write "${
        MARKETING_LEADERS_NOT_READ}" for it, and name the leaders found`
        + " on the web or in the maps source with what their pages show";
    }
  }
  if (L === undefined) return "the dossier's competitors section holds "
    + "the leaders of the client's field: in figures where a source can "
    + "read them, found with what their pages show where not";
  const open = i.document.envelope.openItems.some((o) =>
    o.item.includes(MARKETING_LEADERS_OPEN_ITEM)
    && o.owner === "marketing-strategist");
  return lines.length > 0 && !open ? `the open items carry "${
    MARKETING_LEADERS_OPEN_ITEM}" for the strategist` : null;
}

/** The refusal for a dossier whose leaders' figures rest on no stored
 * reading or differ from it, or null. */
export async function marketingLeadersCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "research-dossier") return null;
  const L = (i.document.body as any)?.competitors?.leaders;
  const rows: Row[] = L?.table ?? [];
  if (!marketingPublicIsOff(env.ports.publicFigures)) {
    const why = await sourceRule(env, tx, i, L);
    if (why !== null) return marketingToolNo("not-ready", why);
  }
  for (const r of rows) {
    const { platform, handle, since, until } = r.reading;
    const mine = <T extends { platform: string; handle: string }>(x: T) =>
      x.platform === platform && x.handle === handle;
    const a = await tx.list(env.run.client, "public-account", (x) =>
      mine(x) && day(x.readAt) >= since && day(x.readAt) <= until);
    const p = await tx.list(env.run.client, "public-post", (x) =>
      mine(x) && day(x.postedAt) >= since && day(x.postedAt) <= until);
    const accounts = a.ok ? a.records.map((x) => x.record) : [];
    const posts = p.ok ? p.records.map((x) => x.record) : [];
    if (accounts.length + posts.length === 0) {
      return marketingToolNo("not-ready", `the figures of the leader `
        + `"${r.name}" rest on no stored reading of ${platform}/${handle}`
        + ` from ${since} to ${until}: read it with public_read first`);
    }
    const why = problems(r, accounts, posts);
    if (why !== null) {
      return marketingToolNo("not-ready", `the leader "${r.name}": ${why}`
        + ": quote the host's figure, as computed");
    }
  }
  return null;
}
