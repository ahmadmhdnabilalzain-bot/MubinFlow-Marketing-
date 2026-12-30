// A recommendation is refused at submit when a discipline it says it
// saw has no signed assessment, when a tier plans a rhythm no account
// keeps, or when a plan holds more pieces a week than the sizing gives
// for its monthly sum (the sizing is the upper bound of a plan). Where
// there is no sizing the bound is not enforced, as for a calendar.
import {
  MarketingPlatformId, marketingRhythmRefusal,
  type MarketingArtifactSubmitInput,
} from "@payroll/contract";
import {
  marketingOffersHold,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingSizingFor } from "./plan-sizing";
import {
  marketingNamesCheck, marketingPriceCheck,
  type PricedTier,
} from "./toolhost-prices";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";
import { marketingKeptAll } from "./talks-read";

type Saw = { discipline: string; version: number };
type Piece = { platform: string; kind: string; perWeek: number };
type Tier = { tier: string; contentForPeriod: string;
  boostingForPeriod?: string; unspent?: string; plan: Piece[] };
type Body = { whatWeSaw?: Saw[]; tiers?: Tier[]; };

const SIGNED = ["signed-off", "released"];

async function unsigned(tx: MarketingStoreOps, client: string,
  rows: readonly Saw[]): Promise<string | null> {
  for (const w of rows) {
    const id = `assessment-${w.discipline}`;
    const l = await tx.list(client, "document", (d) =>
      d.envelope.artifact === id && d.envelope.version === w.version);
    const got = l.ok ? l.records[0]?.record.envelope.status : undefined;
    if (got === undefined || !SIGNED.includes(got)) {
      return `the ${w.discipline} assessment v${w.version} is not signed`
        + " off: sign it off first, or say only what was signed";
    }
  }
  return null;
}

<<<<<<< HEAD
/** The refusal for a recommendation that leans on a field the signed
 * brief leaves "not known" and states no assumption for it. */
async function unassumed(tx: MarketingStoreOps, client: string,
  rows: readonly { field: string }[]): Promise<string | null> {
  const l = await marketingKeptAll(tx, client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status));
  if (l.is === "unread") return `${l.why}: hand in again`;
  const top = l.records.map((r) => r.record).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  const gaps = top === undefined ? [] : marketingUnassumed(top.body, rows);
  return gaps.length === 0 ? null : "the brief says not known at "
    + gaps.join(", ") + ": state what the recommendation assumed there";
}

||||||| merged common ancestors
/** The refusal for a recommendation that leans on a field the signed
 * brief leaves "not known" and states no assumption for it. */
async function unassumed(tx: MarketingStoreOps, client: string,
  rows: readonly { field: string }[]): Promise<string | null> {
  const l = await tx.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status));
  const top = l.ok ? l.records.map((r) => r.record).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0] : undefined;
  const gaps = top === undefined ? [] : marketingUnassumed(top.body, rows);
  return gaps.length === 0 ? null : "the brief says not known at "
    + gaps.join(", ") + ": state what the recommendation assumed there";
}

=======
>>>>>>> origin/claude/w-fourth-join
/** Pieces a week by kind, summed over the platforms of a plan. */
function weekly(plan: readonly Piece[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of plan) out.set(p.kind, (out.get(p.kind) ?? 0) + p.perWeek);
  return out;
}

/** The refusal for a tier whose plan is a rhythm no account keeps, or
 * more than its sum holds: the sizing is the upper bound of a plan. */
async function overSized(env: MarketingToolEnv, tx: MarketingStoreOps,
  tiers: readonly Tier[]): Promise<string | null> {
  const { run, opts } = env;
  for (const t of tiers) {
    for (const p of t.plan) {
      const no = marketingRhythmRefusal(p);
      if (no) return `the ${t.tier} tier: ${no}: plan what an account keeps`;
    }
    if (t.plan.length === 0) continue;
    // the bound is the sum the client entered; none entered, none held
    const ceiling = await tx.get(run.client, "period-budget",
      run.task.period);
    if (!ceiling.ok) continue;
    const s = await marketingSizingFor(tx, opts.pricing, run.client,
      run.task.period, { budget: ceiling.record.budgets.contentCreating,
        days: 30 });
    if (!s) continue;
    if ("unavailable" in s) {
      return `the ${t.tier} tier names pieces and the sizing is not `
        + `available: ${s.unavailable}: a tier is shown with its total `
        + "price and is not written until it can be priced";
    }
    for (const [kind, n] of weekly(t.plan)) {
      const held = s.perWeek.perKind.find((k) => k.kind === kind)
        ?.count ?? 0;
      if (n > held) {
        return `the ${t.tier} tier plans ${n} ${kind} a week and `
          + `AED ${ceiling.record.budgets.contentCreating} a month holds `
          + `${held}: the sizing is the upper bound of a plan`;
      }
    }
  }
  return null;
}

const fils = (m: string) => Number(m.replace(".", ""));

/** The sums the client entered are ceilings, not prices: a tier's own
 * total is the sum of its lines and stays at or under them, and where
 * it is under, the tier says in one line what is left unspent. */
async function shaped(env: MarketingToolEnv, tx: MarketingStoreOps,
  tiers: readonly Tier[]): Promise<string | null> {
  const { run } = env;
  const b = await tx.get(run.client, "period-budget", run.task.period);
  if (!b.ok) return null;
  const { contentCreating: c, boostingAndOthers: o } = b.record.budgets;
  for (const t of tiers) {
    const boost = t.boostingForPeriod ?? "0.00";
    if (fils(t.contentForPeriod) > fils(c) || fils(boost) > fils(o)) {
      return `the ${t.tier} tier is over the sums the client entered: AED`
        + ` ${c} for content and AED ${o} for boosting are ceilings`;
    }
    if ((fils(t.contentForPeriod) < fils(c) || fils(boost) < fils(o))
      && !t.unspent) {
      return `the ${t.tier} tier is under the sums the client entered: `
        + "say what is left unspent";
    }
  }
  return null;
}

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") {
    Object.values(v).forEach((x) => strings(x, out));
  }
  return out;
};

/** Names of the rivals the agency studied: the research dossier's set
 * and every `rival` of the competitor watch. */
async function rivalsOf(tx: MarketingStoreOps, client: string) {
  const l = await marketingKeptAll(tx, client, "document", (d) =>
    ["research-dossier", "competitor-watch", "win-plan"]
      .includes(d.envelope.artifact));
  if (l.is === "unread") return null;
  const names = new Set<string>();
  const walk = (v: unknown, key = "") => {
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) walk(x, k);
    } else if (typeof v === "string" && key === "rival") names.add(v);
  };
  for (const r of l.records) {
    const b: any = r.record.body;
    if (r.record.envelope.artifact === "research-dossier") {
      for (const x of b?.competitors?.set ?? []) names.add(String(x.name));
      for (const x of b?.competitors?.leaders?.table ?? []) {
        names.add(String(x.name));
      }
    } else if (r.record.envelope.artifact === "win-plan") {
      for (const x of b?.strengths ?? []) names.add(String(x.leader));
    } else walk(b);
  }
  return [...names].map((n) => n.trim()).filter((n) => n.length >= 3);
}

// Platforms and tools the product works with are never a rival here.
const TOOLS = ["google", "meta", "instagram", "facebook", "tiktok",
  "youtube", "linkedin", "snapchat", "whatsapp", "x", "pinterest",
  "threads"];
const spoken = (id: string) => [id, id.replace(/-/g, " ")];
const NOT_RIVALS = new Set([...TOOLS, ...MarketingPlatformId.options
  .flatMap(spoken)].map((n) => n.toLowerCase()));

const escapeRe = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The first rival named in the text, or null. A name matches only as a
 * whole name (no letter or digit on either side, any script), without
 * regard to case; a platform or tool of the product is never a rival. */
export const marketingRivalNamed = (text: string,
  rivals: readonly string[]): string | null => {
  for (const n of rivals) {
    if (NOT_RIVALS.has(n.trim().toLowerCase())) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(n.trim())}`
      + "(?![\\p{L}\\p{N}])", "iu");
    if (re.test(text)) return n;
  }
  return null;
};

// An offer, a price or a deadline: what only the client may say it runs.
const MONTH = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const OFFER = [/AED\s?\d[\d,.]*/gi,
  new RegExp(`\\b(until|before|by|ends?)\\s+(\\d{1,2}(st|nd|rd|th)?\\s+)?${
    MONTH}\\b`, "gi"),
  /\bcode\s+[A-Z0-9]{4,}\b/g];
const PERCENT = /\b\d+(\.\d+)?\s?%/g;
// A percent is an offer only beside an offer word in the same sentence.
const WORDS = new RegExp("\\b(off|discounts?|sales?|save[sd]?|saving|"
  + "savings|cashback|free|deals?|promo|promotions?|vouchers?|coupons?)\\b"
  + "|خصم|تخفيض|عرض|مجانا|مجاناً", "i");

const unheld = (m: string, low: string) =>
  !low.includes(m.toLowerCase().replace(/,/g, ""));

/** The first offer, price or deadline in the text that the client's own
 * entries (the signed brief and the intake notes) do not hold. */
export const marketingOfferUnheld = (text: string, held: string):
  string | null => {
  const low = held.toLowerCase().replace(/,/g, "");
  for (const r of OFFER) {
    for (const m of text.match(r) ?? []) if (unheld(m, low)) return m;
  }
  for (const sentence of text.split(/[.!?؟\n]+/)) {
    if (!WORDS.test(sentence)) continue;
    for (const m of sentence.match(PERCENT) ?? []) {
      if (unheld(m, low)) return m;
    }
  }
  return null;
};

async function heldByClient(tx: MarketingStoreOps, client: string) {
  const b = await tx.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief");
  const t = await tx.get(client, "intake", client);
  return JSON.stringify([...(b.ok ? b.records.map((r) => r.record.body)
    : []), t.ok ? t.record.notesData : ""]);
}

/** What the agency proposes, in words: where an offer may not slip in. */
function proposalsOf(artifact: string, body: any): string[] {
  if (artifact === "agency-recommendation") {
    return strings([body.summary, body.threeThings, body.diagnosis,
      body.programme, body.ask, body.whatWeSaw?.map((w: any) => w.digest)]);
  }
  return strings(body.opportunities);
}

/** The documents a client reads: no leader or rival is ever named in
 * them. */
const CLIENT_SEES = ["agency-recommendation", "client-update",
  "status-report", "performance-report", "client-report", "social-report",
  "paid-report", "ranking-report", "roadmap-90d"];

/** The refusal for an assessment or a recommendation that shows the
 * client a rival, or an offer the client did not enter. */
async function leaks(env: MarketingToolEnv, tx: MarketingStoreOps,
  artifact: string, body: unknown): Promise<string | null> {
  const text = proposalsOf(artifact, body as any).join("\n");
  const held = await heldByClient(tx, env.run.client);
  const offer = marketingOfferUnheld(text, held);
  if (offer) {
    return `"${offer}" is an offer, price or deadline the client has not `
      + "entered: name none; ask the client instead";
  }
  if (!CLIENT_SEES.includes(artifact)) return null;
  const rivals = await rivalsOf(tx, env.run.client);
  if (rivals === null) {
    return "the rivals' names could not be read: hand in again";
  }
  const hit = marketingRivalNamed(strings(body).join("\n"), rivals);
  return hit === null ? null : `the document names a rival ("${hit}")`
    + ": the study of rivals is the agency's own and is never shown";
}

/** Copy and calendar pieces: an offer in them is the client's own. */
const OFFER_PIECES = ["copy-deliverable", "content-calendar"];
const ISO = /\b\d{4}-\d{2}-\d{2}\b/g;

/** The offer record the client's own entries make: its terms shown,
 * and the first end date it entered that is not past. None when the
 * client entered no terms: an offer then has no record. */
async function offerOf(tx: MarketingStoreOps, client: string,
  today: string) {
  const b = await tx.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status));
  const top = b.ok ? b.records.map((r) => r.record).sort((x, y) =>
    y.envelope.version - x.envelope.version)[0] : undefined;
  const terms = (top?.body as any)?.offerAndSalesProcess?.offerTerms;
  const n = await tx.get(client, "intake", client);
  if (!terms) return undefined;
  const entered = JSON.stringify([terms, n.ok ? n.record.notesData : ""]);
  const ends = (entered.match(ISO) ?? []).filter((d) => d >= today).sort();
  return { termsShown: true, ...(ends[0] ? { endsOn: ends[0] } : {}) };
}

/** What the public reads of a copy deliverable or a calendar: the
 * hooks, messages, headlines, bodies and call-to-action lines. */
function pieceWords(artifact: string, body: any): string[] {
  if (artifact === "content-calendar") {
    return strings((body.postMessage ?? []).map((m: any) =>
      [m.hook, m.message, m.callToAction?.action]));
  }
  return strings((body.assets ?? []).map((a: any) => [
    a.headline?.map((w: any) => [w.words, w.gloss]),
    a.body?.map((w: any) => [w.words, w.gloss]),
    a.callToAction?.label, a.formText, a.titleAndDescription]));
}

/** The refusal for a copy or calendar piece that reads as an offer the
 * client has not entered with its terms and end date (4ba). */
async function offersHeld(env: MarketingToolEnv, tx: MarketingStoreOps,
  artifact: string, body: unknown): Promise<string | null> {
  if (!OFFER_PIECES.includes(artifact)) return null;
  const day = await env.ports.clock.localDate();
  if (!day.ok) return `the offers gate cannot read the date: ${day.message}`;
  const texts = pieceWords(artifact, body);
  if (texts.length === 0) return null;
  const offer = await offerOf(tx, env.run.client, day.date);
  for (const text of texts) {
    const hold = marketingOffersHold({ text, today: day.date,
      ...(offer ? { offer } : {}) });
    if (hold !== null) return `the piece "${text}" reads as `
      + `an offer the client has not entered: ${hold} Take the offer, `
      + "its terms and its end date from the client; make up none";
  }
  return null;
}

/** The refusal for a recommendation that is not ready, or null. */
export async function marketingRecommendCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const artifact = i.document.envelope.artifact;
  const named = marketingNamesCheck(artifact, i.document.body);
  if (named) return marketingToolNo("not-ready", named);
  const offered = await offersHeld(env, tx, artifact, i.document.body);
  if (offered) return marketingToolNo("not-ready", offered);
  if (!CLIENT_SEES.includes(artifact)
    && !artifact.startsWith("assessment-")) return null;
  const body = i.document.body as Body;
  const why = artifact === "agency-recommendation"
    ? await unsigned(tx, env.run.client, body.whatWeSaw ?? [])
      ?? await overSized(env, tx, body.tiers ?? [])
      ?? await shaped(env, tx, body.tiers ?? [])
      ?? await marketingPriceCheck(env, tx,
        (body.tiers ?? []) as unknown as PricedTier[])
    : null;
  const leak = why ?? await leaks(env, tx, artifact, i.document.body);
  return leak === null ? null : marketingToolNo("not-ready", leak);
}
