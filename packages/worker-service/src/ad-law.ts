// A regulated client's ad words are read against the UAE law pages, in
// place of a person's "Done" mark: fine; needs a permit or licence
// number; or not allowed, with the line of the page it rests on. The
// number is asked of the client once and never guessed; words that are
// not allowed go back to the writer. No person of ours is waited for,
// and nothing here says a regulator accepted anything.
import { createHash } from "node:crypto";
import { quoted } from "./client-messages";
import {
  askNumber, numberOf, PERMITS, type ClientPermit,
} from "./permit-said";
import { tell, type AdsRun, type CreativeState } from "./ads-core";

type Line = { page: string; line: number; quote: string };
export type AdLawVerdict = { verdict: "fine" }
  | ({ verdict: "number"; need: string;
    name: { en: string; ar: string } } & Line)
  | ({ verdict: "not-allowed"; why: string } & Line);
export type AdLawAsk = { client: string; platform: string;
  words: string[];
  /** Words code noticed: the reader judges them by meaning (5br). */
  notes?: string[];
  /** Not a regulated business: the pages that bind everyone. */
  general?: boolean };
export type AdLawPort = {
  read(q: AdLawAsk): Promise<AdLawVerdict>;
  /** Reads all these in one go, so `read` then answers from it. */
  prime?(ads: AdLawAsk[]): Promise<void>;
  /** The managing director's other road, after two rewrites. */
  road(q: AdLawAsk & { reasons: string }): Promise<string> };

/** Where a creative stands with the law reading. */
export type AdLawState = {
  /** The words that passed, hashed: a change is read again. */
  ok?: string; tries?: number; need?: string };
/** Two rewrites, then two other roads, then the ad stays held. */
const REWRITES = 2, ROADS = 2;

export const wordsOf = (c: CreativeState["creative"]) => [c.text.en,
  c.text.ar, ...Object.values(c.search ?? {}).flat()].filter(Boolean);
export const lawCleared = (c: CreativeState) => c.law?.ok !== undefined
  && c.law.ok === hash(wordsOf(c.creative));
/** Held by the law reading: it waits alone, nothing else waits for it. */
export const lawHeld = (r: AdsRun, c: CreativeState) =>
  r.cfg.regulated && c.law !== undefined && !lawCleared(c);
/** May this ad go to its platform now? */
export const mayGo = (r: AdsRun, c: CreativeState) =>
  !r.cfg.regulated || (lawCleared(c) && c.status === "approved");
const hash = (w: string[]) => createHash("sha256")
  .update(JSON.stringify(w)).digest("hex").slice(0, 16);

function withNumber(c: CreativeState["creative"], n: string) {
  const add = (words: string, line: string) =>
    !words || words.includes(n) ? words : `${words}\n${line}`;
  return { ...c, text: {
    en: add(c.text.en, `Permit or licence no.: ${n}`),
    ar: add(c.text.ar, `رقم التصريح أو الترخيص: ${n}`) } };
}

/** The client's answer: checked for form, filed on their record. */
export async function takeNumber(r: AdsRun, a: { need: string;
  number: string; at: string; by: string }): Promise<void> {
  const n = numberOf(a.number);
  if (!n) {
    await tell(r, `permit-form/${a.need}/${a.at}`, {
      en: "That does not look like a permit or licence number. Please "
        + "send it exactly as it is written on your permit.",
      ar: "لا يبدو هذا رقم تصريح أو ترخيص. يرجى إرساله كما هو "
        + "مكتوب في تصريحكم." });
    return;
  }
  await r.e.records.put(PERMITS, `${r.client}/${a.need}`,
    { number: n, at: a.at, by: a.by });
}

/** Reads every ad whose words have not passed yet. */
export async function lawPass(r: AdsRun): Promise<void> {
  if (!r.cfg.regulated) return;
  await r.p.law?.prime?.(Object.values(r.s.creatives).filter((c) =>
    c.status !== "rewriting" && !r.s.built[c.creative.platform]
    && !lawCleared(c) && !c.law?.need).map((c) => ({ client: r.client,
    platform: c.creative.platform, words: wordsOf(c.creative) })));
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (c.status === "rewriting" || r.s.built[c.creative.platform]
      || lawCleared(c)) continue;
    const law = r.p.law;
    if (!law) {
      r.s.held[id] = ["the ad-law reading is not joined"];
      continue;
    }
    await one(r, law, id, c);
  }
}

async function one(r: AdsRun, law: AdLawPort, id: string,
  c: CreativeState) {
  const st = c.law ??= {};
  if (st.need && await release(r, id, c)) return;
  if (st.need) return;
  const q = { client: r.client, platform: c.creative.platform,
    words: wordsOf(c.creative) };
  const v = await law.read(q);
  if (v.verdict === "fine") {
    st.ok = hash(q.words);
    delete r.s.held[id];
  } else if (v.verdict === "number") {
    st.need = v.need;
    if (await release(r, id, c)) return;
    await askNumber(r.e.records, r.client, v.need, r.at);
    r.s.held[id] = [`waiting for your ${v.name.en} number`];
    await tell(r, `permit/${v.need}`, {
      en: `Your ad needs a number before it can run. Please send your `
        + `${quoted(v.name.en)} number. The rest goes on meanwhile.`,
      ar: `يحتاج إعلانكم إلى رقم قبل نشره. يرجى إرسال رقم `
        + `${quoted(v.name.ar)}. ويستمر العمل على الباقي.` });
  } else await refuse(r, law, id, c, { ...q,
    reasons: `${v.why} (${v.page} line ${v.line}: "${v.quote}")` });
}

/** The number filed for this client goes into the ad, which goes on. */
async function release(r: AdsRun, id: string, c: CreativeState) {
  const had = await r.e.records.get<ClientPermit>(PERMITS,
    `${r.client}/${c.law!.need}`);
  if (!had) return false;
  c.creative = withNumber(c.creative, had.number);
  c.law = { ok: hash(wordsOf(c.creative)) };
  delete r.s.held[id];
  return true;
}

async function refuse(r: AdsRun, law: AdLawPort, id: string,
  c: CreativeState, q: AdLawAsk & { reasons: string }) {
  const n = c.law!.tries ?? 0;
  if (n >= REWRITES + ROADS) {
    r.s.held[id] = [`not allowed as written: ${q.reasons}`.slice(0, 300)];
    return;
  }
  const note = n < REWRITES ? `Not allowed: ${q.reasons}. Write it again.`
    : `Take another road, chosen by the managing director: ${
      await law.road(q)}. The last words were not allowed: ${q.reasons}.`;
  c.law!.tries = n + 1;
  r.s.held[id] = ["the words are being written again"];
  Object.assign(c, { status: "rewriting", note });
  delete c.how;
  delete c.told;
}
