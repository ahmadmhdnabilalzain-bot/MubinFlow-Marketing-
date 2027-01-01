// What a document may not show: a leader or rival named where the
// client reads, an offer, price or deadline the client did not enter,
// and a copy or calendar piece that reads as such an offer.
import {
  MarketingPlatformId, type MarketingArtifactSubmitInput,
} from "@payroll/contract";
import {
  marketingOffersHold,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingNamesCheck } from "./toolhost-client-words";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";
import { marketingKeptAll } from "./talks-read";

const SIGNED = ["signed-off", "released"];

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
    ["research-dossier", "competitor-watch"]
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
    } else walk(b);
  }
  return [...names].map((n) => n.trim()).filter((n) => n.length >= 3);
}

// Platforms and tools the product works with are never a rival here.
const TOOLS = ["google", "meta", "instagram", "facebook", "tiktok",
  "youtube", "linkedin", "snapchat", "whatsapp", "x",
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

/** The documents a client reads: no leader or rival is ever named in
 * them. */
const CLIENT_SEES = ["client-update", "status-report",
  "performance-report", "client-report", "social-report",
  "paid-report", "ranking-report", "roadmap-90d"];

/** The refusal for an assessment or a client's document that shows a
 * rival, or an offer the client did not enter. */
async function leaks(env: MarketingToolEnv, tx: MarketingStoreOps,
  artifact: string, body: unknown): Promise<string | null> {
  const text = strings((body as any)?.opportunities).join("\n");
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
  today: string, job: string | undefined) {
  const b = await tx.list(client, "document", (d) =>
    d.envelope.artifact === "client-brief"
    && SIGNED.includes(d.envelope.status)
    // the order's own brief, or one of no order
    && (job === undefined || d.jobNumber === undefined
      || d.jobNumber === job));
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
  const offer = await offerOf(tx, env.run.client, day.date,
    env.run.task.jobNumber);
  for (const text of texts) {
    const hold = marketingOffersHold({ text, today: day.date,
      ...(offer ? { offer } : {}) });
    if (hold !== null) return `the piece "${text}" reads as `
      + `an offer the client has not entered: ${hold} Take the offer, `
      + "its terms and its end date from the client; make up none";
  }
  return null;
}

/** The refusal for a document that shows what it may not, or null. */
export async function marketingShownCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const artifact = i.document.envelope.artifact;
  const named = marketingNamesCheck(artifact, i.document.body);
  if (named) return marketingToolNo("not-ready", named);
  const offered = await offersHeld(env, tx, artifact, i.document.body);
  if (offered) return marketingToolNo("not-ready", offered);
  if (!CLIENT_SEES.includes(artifact)
    && !artifact.startsWith("assessment-")) return null;
  const leak = await leaks(env, tx, artifact, i.document.body);
  return leak === null ? null : marketingToolNo("not-ready", leak);
}
