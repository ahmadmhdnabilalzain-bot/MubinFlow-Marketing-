// What a document owes to the chain's record of the month (round 69,
// C3): a calendar holds the package's number of pieces and the plan's
// mix of kinds; a proposal and a recommendation state the record's
// price; a research dossier's competitor set holds the five rivals
// that were studied. Where the month has no complete record there is
// nothing to agree with, and nothing is refused. The refusal names the
// field.
import {
  marketingChainKey,
  type MarketingArtifactSubmitInput, type MarketingChainRecord,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Rec = { plan?: { mix?: Record<string, number> };
  price?: { priceAed: number };
  shortlist?: { top?: { name: string; host: string; handle?: string }[] };
  study?: { roster?: { handle: string; state: string }[] } };
type Held = { rec: Rec; month: string; pkg: number };

const FILMS = ["reel", "short", "video"];
const KIND_OF: Record<string, string> = { carousel: "carousel",
  static: "picture" };
const NETWORKS = ["instagram", "tiktok", "youtube"];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
/** A whole-dirham price as a money string (the chain rounds to ten). */
const money = (n: number) => {
  const [w, f = ""] = String(n).split(".");
  return `${w}.${f.padEnd(2, "0")}`;
};

async function heldFor(env: MarketingToolEnv, tx: MarketingStoreOps):
  Promise<Held | null> {
  const { client, task } = env.run;
  const one = await tx.get(client, "chain-record",
    marketingChainKey({ client, month: task.period }));
  let r: MarketingChainRecord | undefined = one.ok ? one.record : undefined;
  if (!r) {
    const l = await tx.list(client, "chain-record");
    r = (l.ok ? l.records.map((x) => x.record) : []).sort((a, b) =>
      b.month.localeCompare(a.month))[0];
  }
  return r && r.state === "complete" ? { rec: r.record as Rec,
    month: r.month, pkg: r.package } : null;
}

const no = (m: string) => marketingToolNo("not-ready", `held: ${m}`);

function calendarProblem(b: { postContent?: { contentType?: string }[];
  postSlots?: unknown[] }, h: Held): string | null {
  const rows = b.postContent ?? [];
  const slots = b.postSlots ?? [];
  if (rows.length !== h.pkg) {
    return `postContent holds ${rows.length} pieces: the package of `
      + `${h.month} is ${h.pkg} posts a month`;
  }
  if (slots.length !== h.pkg) {
    return `postSlots holds ${slots.length} slots: the package of `
      + `${h.month} is ${h.pkg} posts a month`;
  }
  const mix = h.rec.plan?.mix ?? {};
  const have: Record<string, number> = {};
  for (const r of rows) {
    const t = r.contentType ?? "";
    const k = FILMS.includes(t) ? "film" : KIND_OF[t] ?? "other";
    have[k] = (have[k] ?? 0) + 1;
  }
  const want = { film: (mix.reel ?? 0) + (mix.motion ?? 0),
    carousel: mix.carousel ?? 0, picture: mix.picture ?? 0, other: 0 };
  for (const [k, n] of Object.entries(want)) {
    if ((have[k] ?? 0) !== n) {
      return `postContent.contentType holds ${have[k] ?? 0} ${k} pieces: `
        + `the plan of ${h.month} has ${n}`;
    }
  }
  return null;
}

type Fee = { label?: string; amount?: string };
function proposalProblem(b: { feesAndBilling?: { fees?: Fee[] } },
  h: Held): string | null {
  const price = h.rec.price?.priceAed;
  if (price === undefined) return null;
  for (const [i, f] of (b.feesAndBilling?.fees ?? []).entries()) {
    if (/social/i.test(f.label ?? "") && f.amount !== money(price)) {
      return `feesAndBilling.fees.${i}.amount states ${f.amount} for `
        + `social: the chain's price for ${h.month} is ${money(price)}`;
    }
  }
  return null;
}

type Tier = { tier: string; monthlyContent?: string; pricesToFollow?: true;
  plan?: { platform: string; perWeek: number }[] };
function recommendProblem(b: { tiers?: Tier[] }, h: Held): string | null {
  const price = h.rec.price?.priceAed;
  if (price === undefined) return null;
  for (const [i, t] of (b.tiers ?? []).entries()) {
    const posts = (t.plan ?? []).filter((p) => NETWORKS.includes(p.platform))
      .reduce((n, p) => n + Math.round(p.perWeek * 52 / 12), 0);
    if (!t.pricesToFollow && posts === h.pkg
      && t.monthlyContent !== money(price)) {
      return `tiers.${i}.monthlyContent states ${t.monthlyContent} for the `
        + `social package of ${h.pkg} posts: the chain's price for `
        + `${h.month} is ${money(price)}`;
    }
  }
  return null;
}

type Rival = { name?: string; website?: string };
function dossierProblem(b: { competitors?: { set?: Rival[];
  leaders?: { table?: Rival[]; found?: Rival[] } } }, h: Held):
  string | null {
  const studied = new Set((h.rec.study?.roster ?? [])
    .filter((x) => x.state === "studied").map((x) => x.handle));
  const rivals = (h.rec.shortlist?.top ?? []).filter((s) =>
    s.handle !== undefined && studied.has(s.handle));
  const all = [...(b.competitors?.set ?? []),
    ...(b.competitors?.leaders?.table ?? []),
    ...(b.competitors?.leaders?.found ?? [])];
  const host = (u?: string) => { try {
    return new URL(u ?? "").hostname.replace(/^www\./, "");
  } catch { return ""; } };
  for (const r of rivals) {
    const seen = all.some((c) => norm(c.name ?? "") === norm(r.name)
      || host(c.website) === r.host.replace(/^www\./, ""));
    if (!seen) {
      return `competitors.set leaves out ${r.name}, one of the five `
        + `rivals studied for ${h.month}`;
    }
  }
  return null;
}

/** The refusal for a document that disagrees with the month's chain
 * record, or null. */
export async function marketingChainCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const art = i.document.envelope.artifact;
  const b = i.document.body as never;
  if (!["content-calendar", "proposal", "agency-recommendation",
    "research-dossier"].includes(art)) return null;
  const h = await heldFor(env, tx);
  if (!h) return null;
  const bad = art === "content-calendar" ? calendarProblem(b, h)
    : art === "proposal" ? proposalProblem(b, h)
      : art === "agency-recommendation" ? recommendProblem(b, h)
        : dossierProblem(b, h);
  return bad === null ? null : no(bad);
}

