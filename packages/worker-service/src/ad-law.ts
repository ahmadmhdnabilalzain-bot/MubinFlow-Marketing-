// A regulated client's ad words are read against the UAE law pages, in
// place of a person's "Done" mark: fine; needs a permit or licence
// number; or not allowed, with the line of the page it rests on. The
// number is asked of the client once and never guessed; words that are
// not allowed go back to the writer. No person of ours is waited for,
// and nothing here says a regulator accepted anything.
import { createHash } from "node:crypto";
import { permitLine } from "./permit-lines";
import {
  askNumber, numberOf, PERMITS, type ClientPermit,
} from "./permit-said";
import { tell, type AdsRun, type CreativeState } from "./ads-core";
import { adWordsWhy } from "./ads-words-gate";
import { marketingAdLanguages } from "@payroll/contract";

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
  ok?: string; tries?: number; need?: string;
  /** The number put into the words. */
  number?: string;
  /** The words the number was asked for, hashed. */
  asked?: string };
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
    ar: add(c.text.ar, `№ ${n}`) } };
}

/** The client's answer: checked for form, filed on their record. */
export async function takeNumber(r: AdsRun, a: { need: string;
  number: string; at: string; by: string }): Promise<void> {
  const n = numberOf(a.number);
  if (!n) {
    await tell(r, `permit-form/${a.need}/${a.at}`, permitLine("form"));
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
    if (!r.s.built[c.creative.platform]) await correct(r, c);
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
  // words changed while waiting were never read: read them
  if (st.need && st.asked !== hash(wordsOf(c.creative))) delete st.need;
  if (st.need && await release(r, law, id, c)) return;
  if (st.need) return;
  const q = { client: r.client, platform: c.creative.platform,
    words: wordsOf(c.creative) };
  const v = await law.read(q);
  if (v.verdict === "fine") {
    st.ok = hash(q.words);
    delete r.s.held[id];
  } else if (v.verdict === "number") {
    st.need = v.need;
    st.asked = hash(q.words);
    if (await release(r, law, id, c)) return;
    await askNumber(r.e.records, r.client, v.need, r.at);
    r.s.held[id] = [`waiting for your ${v.name.en} number`];
    await tell(r, `permit/${v.need}`, permitLine("ad", v.name));
  } else await refuse(r, law, id, c, { ...q,
    reasons: `${v.why} (${v.page} line ${v.line}: "${v.quote}")` });
}

const filed = (r: AdsRun, need: string) =>
  r.e.records.get<ClientPermit>(PERMITS, `${r.client}/${need}`);
const tellFiled = (r: AdsRun, need: string, n: string) => tell(r,
  `permit-filed/${need}/${n}`, permitLine("filed", { en: n, ar: n }));

/** The number filed for this client goes into the ad, which goes on;
 * an ad it makes too long goes back to its writer first. */
async function release(r: AdsRun, law: AdLawPort, id: string,
  c: CreativeState) {
  const { need } = c.law!;
  const had = await filed(r, need!);
  if (!had) return false;
  await tellFiled(r, need!, had.number);
  const next = withNumber(c.creative, had.number);
  const long = adWordsWhy({ ...next.text, ...(next.search
    ? { search: next.search } : {}) }, [],
  marketingAdLanguages(r.cfg.form.languages), r.s.claims);
  if (long) {
    await refuse(r, law, id, c, { client: r.client,
      platform: c.creative.platform, words: wordsOf(c.creative),
      reasons: `${long} once the permit number line is added: write it `
        + "shorter, leaving room for the number" });
    return true;
  }
  c.creative = next;
  // `asked` now names the need the number answered
  c.law = { asked: need!, number: had.number, ok: hash(wordsOf(next)) };
  delete r.s.held[id];
  return true;
}

/** A corrected number replaces the old one before the ad is built. */
async function correct(r: AdsRun, c: CreativeState) {
  const st = c.law;
  if (!st?.number || !st.asked || !lawCleared(c)) return;
  const had = await filed(r, st.asked);
  if (!had || had.number === st.number) return;
  const swap = (s: string) => s.replace(st.number!, had.number);
  c.creative = { ...c.creative, text: { en: swap(c.creative.text.en),
    ar: swap(c.creative.text.ar) } };
  st.number = had.number;
  st.ok = hash(wordsOf(c.creative));
  await tellFiled(r, st.asked, had.number);
}

async function refuse(r: AdsRun, law: AdLawPort, id: string,
  c: CreativeState, q: AdLawAsk & { reasons: string }) {
  const n = c.law!.tries ?? 0;
  if (n >= REWRITES + ROADS) {
    r.s.held[id] = [`not allowed as written: ${q.reasons}`.slice(0, 300)];
    return;
  }
  const note = n < REWRITES ? `Not as written: ${q.reasons}. Write it again.`
    : `Take another road, chosen by the managing director: ${
      await law.road(q)}. The last words were not allowed: ${q.reasons}.`;
  c.law!.tries = n + 1;
  r.s.held[id] = ["the words are being written again"];
  Object.assign(c, { status: "rewriting", note });
  delete c.how;
  delete c.told;
}
