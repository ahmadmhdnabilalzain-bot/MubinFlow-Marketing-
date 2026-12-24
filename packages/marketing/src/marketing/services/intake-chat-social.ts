// The social content order's briefing (SOC-03, LEDGER 4uk, 4ul, 4um,
// 4fq): besides the floor of its question set, the agent finds out in
// open talk what the client's own photos are, what music, what
// voiceover and anything the owner did not list (a religious client,
// a client with no budget for reels). The code holds only the gates:
// a closed menu is refused, an answer outside what we can make is
// refused with the reason, and the brief is not ready until every
// topic is answered or declined. The answers live in the `answers` of
// the order's social form record, read and written through one port.
import { marketingWords } from "./chat-words";

/** The `answers` of the social form record (host-prod social-form). */
export type MarketingSocialAnswers = {
  material?: string[];
  music?: "none" | "no-lyrics" | "calm" | { other: string };
  voiceover?: { voice: "male" | "female"; language: string;
    dialect?: string };
  notes?: string;
};

/** The form record's answers, read and written by order. */
export type MarketingSocialPort = {
  read(client: string, order: string):
    Promise<MarketingSocialAnswers | undefined>;
  write(client: string, order: string, a: MarketingSocialAnswers):
    Promise<{ ok: true } | { ok: false; message: string }>;
};

/** What the agent may add in one turn: patches of the answers. A
 * topic the client declines is said so, never left out. */
export type MarketingSocialTurn = {
  material?: unknown; music?: unknown;
  /** "none", or { voice, language, dialect? }. */
  voiceover?: unknown;
  /** Anything else the client needs us to know, in the client's
   * meaning; or `nothingElse` when the client has nothing. */
  notes?: unknown; nothingElse?: boolean;
};

/** What the agent is told each turn. */
export type MarketingSocialGuide = { topics: string[];
  answers: MarketingSocialAnswers; open: string[];
  dialects: readonly string[] };

// The voices we generate. No Emirati one: no generated voice speaks
// Emirati dialect in an advertisement (ruling of 24 December).
export const MARKETING_SOCIAL_DIALECTS: readonly string[] = [
  "Modern Standard Arabic", "English"];

const TOPICS = [
  "the client's own photos and material: which, or none",
  "music: none, no lyrics, calm, or what the client says instead",
  "voiceover: a male or a female voice and the language; Arabic is "
  + "spoken in Modern Standard Arabic, never a generated Emirati voice; "
  + "or none",
  "anything the list does not cover that the client needs us to know "
  + "(beliefs to respect, a limit on budget or on kinds of post)"];

const NO_VOICE = "Voiceover: none.";
const NO_MORE = "Anything else: nothing.";
const MARKERS = new Set([NO_VOICE, NO_MORE]);

const OTHER_DIALECT = new RegExp("egypt|masri|levant|shami|syria|leban"
  + "|jordan|palest|iraq|saudi|hejaz|najdi|maghreb|morocc|algeria"
  + "|tunisia|sudan|yemen|libya|مصري|شامي|لبناني|سعودي|عراقي", "i");
const EMIRATI = /emirat|gulf|khaleej|khaleeji|خليج|إمارات|اماراتي/i;
const MSA = /modern|msa|fus?ha|standard|فصح/i;

const lines = (a: MarketingSocialAnswers) => (a.notes ?? "").split("\n");

/** The topics still to be answered or declined; empty when all are. */
export function marketingSocialOpen(a: MarketingSocialAnswers): string[] {
  const ls = lines(a);
  const open: string[] = [];
  if (a.material === undefined) open.push("the client's own photos");
  if (a.music === undefined) open.push("music");
  if (a.voiceover === undefined && !ls.includes(NO_VOICE)) {
    open.push("voiceover");
  }
  const free = ls.filter((l) => l !== "" && !MARKERS.has(l));
  if (free.length === 0 && !ls.includes(NO_MORE)) {
    open.push("anything else the client needs us to know");
  }
  return open;
}

/** The agent's guide for this turn, from the answers kept so far. */
export const marketingSocialGuide = (a: MarketingSocialAnswers):
MarketingSocialGuide => ({ topics: TOPICS, answers: a,
  open: marketingSocialOpen(a), dialects: MARKETING_SOCIAL_DIALECTS });

const text = (v: unknown) => typeof v === "string"
  ? marketingWords(v) : "";

const DIALECT_ONLY = `only ${MARKETING_SOCIAL_DIALECTS.join(", ")} can `
  + "be made: offer the client those";
const NO_EMIRATI = "no generated voice speaks Emirati dialect in an "
  + `advertisement; ${DIALECT_ONLY}`;

function dialectOf(v: unknown, language: string):
{ ok: true; dialect?: string } | { ok: false; why: string } {
  const d = text(v);
  const ar = /arab|عرب/i.test(language);
  if (EMIRATI.test(d) || EMIRATI.test(language)) {
    return { ok: false, why: NO_EMIRATI };
  }
  if (OTHER_DIALECT.test(d) || OTHER_DIALECT.test(language)) {
    return { ok: false, why: DIALECT_ONLY };
  }
  if (d === "") return { ok: true };
  const named = MSA.test(d) ? "Modern Standard Arabic" : null;
  if (named === null) {
    return /english/i.test(d) ? { ok: true }
      : { ok: false, why: `"${d}" is not a dialect we make` };
  }
  return ar ? { ok: true, dialect: named }
    : { ok: false, why: "a dialect needs the language Arabic" };
}

function voiceOf(v: unknown, out: MarketingSocialAnswers,
  problems: string[]) {
  if (v === "none") { delete out.voiceover; return "none"; }
  const o = (v ?? {}) as Record<string, unknown>;
  const language = text(o["language"]);
  const voice = o["voice"];
  if ((voice !== "male" && voice !== "female") || language === "") {
    problems.push("voiceover is 'none' or a male or female voice with a "
      + "language");
    return "bad";
  }
  const d = dialectOf(o["dialect"], language);
  if (!d.ok) { problems.push(`voiceover: ${d.why}`); return "bad"; }
  out.voiceover = { voice, language, ...(d.dialect
    ? { dialect: d.dialect } : {}) };
  return "set";
}

function musicOf(v: unknown, out: MarketingSocialAnswers,
  problems: string[]) {
  if (v === "none" || v === "no-lyrics" || v === "calm") {
    out.music = v; return;
  }
  const other = text((v as { other?: unknown } | null)?.other);
  if (other === "") {
    problems.push("music is none, no-lyrics, calm, or {other: the "
      + "client's own words}");
    return;
  }
  out.music = { other };
}

/** Puts one turn's patches on the answers kept so far: the new
 * answers, or what the agent got wrong. */
export function marketingSocialTake(was: MarketingSocialAnswers,
  t: MarketingSocialTurn | undefined):
{ ok: true; answers: MarketingSocialAnswers } | { ok: false;
  problems: string[] } {
  const out: MarketingSocialAnswers = { ...was };
  const problems: string[] = [];
  if (t?.material !== undefined) {
    out.material = Array.isArray(t.material)
      ? t.material.map(text).filter(Boolean) : [];
  }
  if (t?.music !== undefined) musicOf(t.music, out, problems);
  const ls = lines(was);
  let noVoice = ls.includes(NO_VOICE);
  if (t?.voiceover !== undefined) {
    const r = voiceOf(t.voiceover, out, problems);
    noVoice = r === "none" || (r === "bad" && noVoice);
  }
  if (out.voiceover) noVoice = false;
  const free = t?.notes !== undefined ? text(t.notes)
    : ls.filter((l) => l !== "" && !MARKERS.has(l)).join(" ");
  const kept = [...(noVoice ? [NO_VOICE] : []), ...(free ? [free] : []),
    ...(!free && (t?.nothingElse === true || ls.includes(NO_MORE))
      ? [NO_MORE] : [])];
  if (kept.length > 0) out.notes = kept.join("\n");
  else delete out.notes;
  return problems.length > 0 ? { ok: false, problems }
    : { ok: true, answers: out };
}

const MENU = new RegExp("(choose|pick|select) (one )?(of|from)"
  + "|one of (the|these)|only (these|the following)|the options are"
  + "|options:|\\(a\\).*\\(b\\)|\\b1[).].*\\b2[).]", "is");
const OPEN = new RegExp("other|else|own words|something different"
  + "|tell me|anything|your idea|أخرى|آخر|بكلماتك|غير ذلك|أي شيء", "i");

/** A reply that offers a fixed list and nothing open beside it is
 * refused: the client may always say it in its own words. */
export const marketingSocialMenuFault = (say: string): string | null =>
  MENU.test(say) && !OPEN.test(say) ? "you offered a fixed list: "
    + "always leave room for the client's own words, say so in the "
    + "same reply" : null;

/** The gates of one social turn: the words, the answers it adds and,
 * when the agent asks for the review, that no topic is left open. */
export function marketingSocialCheck(was: MarketingSocialAnswers,
  t: { say: string; social?: MarketingSocialTurn | undefined },
  wantsReview: boolean):
{ ok: true; answers: MarketingSocialAnswers } | { ok: false;
  notice: string } {
  const menu = marketingSocialMenuFault(t.say);
  if (menu) return { ok: false, notice: menu };
  const r = marketingSocialTake(was, t.social);
  if (!r.ok) return { ok: false, notice: r.problems.join("; ") };
  const open = marketingSocialOpen(r.answers);
  return wantsReview && open.length > 0 ? { ok: false,
    notice: `not ready: still to ask or have declined: ${
      open.join("; ")}` } : { ok: true, answers: r.answers };
}
