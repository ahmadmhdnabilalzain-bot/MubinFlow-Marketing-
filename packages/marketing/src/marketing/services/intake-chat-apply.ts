// What the code does with one turn of the intake agent (LEDGER 4le,
// 4lq): the agent says what it likes and writes the brief in its own
// headings; the code checks only the floor facts and the honesty of
// the turn, and refuses with the reason when it must. A refused turn
// changes nothing.
import type { MarketingChatAsks } from "./intake-chat-colleague";
import { marketingAsking, marketingSaidTwice } from "./intake-ask-once";
import { MARKETING_SETTLE } from "./intake-chat-brief";
import type { MarketingDeclared } from "@payroll/contract";
import type { MarketingSaidYes } from "./intake-chat-examples";
import { marketingSectorListShown } from "./intake-chat-shown";
import {
  marketingArabicChatFaults,
} from "@payroll/marketing-arabic-gate/chat";
import {
  MARKETING_INTAKE_FIELDS, MarketingBrandSource, marketingLogoSignProblems,
  MarketingSector,
  marketingSectorIsNew, type MarketingAssetsMissing,
  type MarketingAskKind,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatClean, marketingChatKeep,
  marketingChatMissing, marketingChatScenario,
} from "./intake-chat-fields";
import {
  marketingFloorOf, marketingIntakeSpoke as spoke, tooLong,
} from "./intake-chat-floor";
import { marketingLogoListed } from "./intake-logo";
import {
  marketingPositioningTaken, marketingPositioningUnshown,
} from "./intake-chat-positioning";
import {
  marketingScopeAssets, marketingExamplesLine, marketingScopeBenchmarks,
  marketingScopeList, marketingScopeMissing, marketingScopeReadBack,
} from "./intake-chat-scope";

import { marketingWords } from "./chat-words";
import {
  marketingNeedsTaken, type MarketingMaterialClaim,
} from "./intake-needs";
import type { MarketingClaimsChecked } from "./intake-material-door";
/** What one turn of the agent says and learns. */
export type MarketingIntakeAgentTurn = MarketingChatAsks & {
  /** What the client reads: a question, a summary, anything. */
  say: string;
  /** To the reviewer, while its points are open: what was changed. */
  words?: string | undefined;
  /** Answers the client gave, each against its field in the service's
   * question set (contact, sector, site ...). */
  /** The addresses the reply says were looked at, and those it only
   * writes: every address in `say` is in one of the two. */
  checked?: string[] | undefined;
  mentioned?: string[] | undefined;
  /** Lines filled from what was read, to be shown to the client. */
  found?: { field: string; value: string; from: string[] }[]
    | undefined;
  /** The held line `say` asks the client to confirm. */
  asksBack?: string | undefined;
  floor?: { field: string; value: string;
    /** For `logoFiles`: the ref of the upload that is the logo. */
    file?: string | undefined;
    from?: number[] | undefined;
    answer?: "yes" | "no" | "unclear" | undefined;
    question?: string | undefined }[] | undefined;
  /** What the client just said of their business, or what they will not
   * have, that no field holds: kept in their profile (4zq). */
  remember?: string[] | undefined;
  /** The reference sites the client named so far, with what they like
   * about each (the whole list; it replaces the last). */
  benchmarks?: { url?: string | undefined; handle?: string | undefined;
    platform?: string | undefined; like: string;
    named?: string | undefined; dislikes?: string | undefined;
    saw?: string | undefined;
    /** The client's words on the address shown, as the agent read them. */
    confirm?: MarketingSaidYes | undefined }[] | undefined;
  /** Which of copy, photos and logo the client does not have. */
  assets?: MarketingAssetsMissing | undefined;
  /** The exact deliverable list, one line each; read back in `say`. */
  deliverables?: string[] | undefined;
  /** The draft brief: a heading and the agent's text under it. */
  brief?: { heading: string; text: string }[] | undefined;
  /** Fields of the order's form, as the client has answered them. */
  orderForm?: Record<string, unknown> | undefined;
  /** The visitor's actions in the client's order, with targets. */
  actions?: unknown;
  /** The business sector (LEDGER 4ph, 4pi), asked first: the client's
   * own words and the sector id the agent resolved them to. A sector
   * not on our list is a new one, added for this order. */
  sector?: { words: string; id: string } | undefined;
  /** Whether the client has a brand (LEDGER 4lu). */
  brandSource?: unknown;
  /** The client said it has no logo (needed for brand none on an
   * upgrade). */
  noLogo?: boolean | undefined;
  /** Who buys and why the client is stronger (LEDGER 4zd): each line
   * sourced `client:<field>` or a research finding's source. */
  positioning?: unknown;
  /** The whole needs list as worked out now (replaces the last). */
  needs?: unknown;
  /** Files that passed the look, each against the need it meets. */
  materials?: MarketingMaterialClaim[] | undefined;
  /** What this message asks the client's consent for, if anything: a
   * page by its address, a picture by its file name, the list. */
  asks?: { kind: MarketingAskKind; of: string } | undefined;
  /** The checklist lines this message asks the client for. */
  asking?: string[] | undefined;
  /** What the client's message said of pictures or pages. */
  consent?: MarketingDeclared | undefined;
  /** The agent saw a password or other secret in the client's words. */
  secretSeen?: boolean | undefined;
  /** The agent holds that the brief is enough to be reviewed. */
  ready?: boolean | undefined;
};

/** LEDGER 4me: a reply in Arabic passes the engine's checks before it
 * is sent; what it breaks goes back to the agent as the notice. */
const arabicFaults = (say: string, v?: string) =>
  (arabicShare(say) < 0.5 ? [] : marketingArabicChatFaults(say, v))
  .map((f) => `Arabic in your reply: ${f}`);

/** The share of a reply's letters that are Arabic: a reply in English
 * that only quotes an Arabic name is not an Arabic reply, and its Latin
 * commas are right. */
const arabicShare = (say: string): number => {
  const letters = say.match(/\p{L}/gu)?.length ?? 0;
  const arabic = say.match(/[\u0621-\u064A]/g)?.length ?? 0;
  return letters === 0 ? 0 : arabic / letters;
};

function briefOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  const brief = { ...st.brief };
  const problems: string[] = [];
  let changed = false;
  for (const b of t.brief ?? []) {
    const h = marketingWords(b.heading);
    const x = marketingChatKeep(b.text);
    if (h === "" || x === "") continue;
    if (brief[h] !== x) { brief[h] = x; changed = true; }
  }
  return { brief, changed, problems };
}

/** LEDGER 4ph, 4pi: the business sector is asked first, in an open
 * question, and the client's words are kept. Until it is recorded no
 * floor fact, brief item, brand or ready is taken. */
function sectorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  const none = { sectorWords: st.sectorWords, sector: st.sector,
    sectorNew: st.sectorNew, problems: [] as string[] };
  if (t.sector === undefined) {
    const early = (t.floor?.length ?? 0) > 0 || (t.brief?.length ?? 0) > 0
      || t.brandSource !== undefined || t.ready === true;
    return st.sector === undefined && early ? { ...none, problems: [
      "ask first, in an open question, what the business does, and "
      + "record `sector` with the client's own words; nothing else is "
      + "taken before it"] } : none;
  }
  const words = marketingWords(t.sector.words);
  const id = MarketingSector.safeParse(t.sector.id);
  const problems: string[] = [];
  if (!spoke(st)) problems.push("nothing is recorded before the client "
    + "speaks");
  if (words === "") problems.push("sector: the client's own words are "
    + "kept with it");
  if (!id.success) problems.push("sector: a kebab-case id that is not "
    + "`general`; a business outside our list gets a new id");
  if (problems.length > 0 || !id.success) return { ...none, problems };
  return { sectorWords: words, sector: id.data,
    sectorNew: marketingSectorIsNew(id.data), problems };
}

/** LEDGER 4lz: whether the client has a website is settled next. Until
 * `site` is recorded no brief item, brand or ready is taken. */
function siteFirst(st: MarketingIntakeChatState,
  floor: MarketingIntakeChatState["floor"], t: MarketingIntakeAgentTurn) {
  if (!MARKETING_INTAKE_FIELDS[st.service].site
    || floor["site"] !== undefined) return [] as string[];
  const early = (t.brief?.length ?? 0) > 0 || t.brandSource !== undefined
    || t.ready === true;
  return early ? ["ask first whether the client has a website (and its "
    + "address) and record `site`; nothing else goes in the brief before"]
    : [];
}

function brandOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  if (t.brandSource === undefined) {
    return { value: st.brandSource, problems: [] as string[] };
  }
  const p = MarketingBrandSource.safeParse(t.brandSource);
  const unsure = p.success && p.data.kind === "existing"
    && !p.data.confirmedByClient;
  if (!p.success || unsure) return { value: st.brandSource, problems: [
    "brandSource: existing needs the logo, colours and the client's "
    + "confirmation (confirmedByClient true); none is {kind: none}"] };
  const joined = marketingLogoSignProblems(p.data);
  if (joined.length > 0) return { value: st.brandSource, problems: joined };
  return { value: p.data, problems: [] as string[] };
}

/** Applies a turn to the state, or says why it is refused. The turn's
 * words are not added to the transcript here. `site` is set when the
 * client gave an address the survey has not read. */
export function marketingChatApply(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string,
  may: MarketingClaimsChecked = new Map()):
{ ok: true; state: MarketingIntakeChatState; site: string | null;
  wantsReview: boolean }
| { ok: false; problems: string[];
  kept: Partial<MarketingIntakeChatState> } {
  const f = marketingFloorOf(st, t, at);
  const b = briefOf(st, t);
  const bs = brandOf(st, t);
  const early = siteFirst(st, f.floor, t);
  const sec = sectorOf(st, t);
  const s = scopeOf(st, t, spoke(st));
  const pos = marketingPositioningTaken({ ...st, floor: f.floor },
    t.positioning);
  const written = pos.value ?? st.positioning;
  const needs = marketingNeedsTaken(st, t, at, may);
  const problems = [...(marketingWords(t.say) === ""
    ? ["say is empty"] : []), ...arabicFaults(t.say, st.arabicVariety),
  ...marketingSectorListShown(t.say),
  ...f.problems,
  ...b.problems, ...bs.problems, ...sec.problems, ...early,
  ...s.problems, ...pos.problems, ...needs.problems,
  ...(t.ready === true ? unshown(t.say, written) : []),
  ...(t.ready === true && !marketingScopeReadBack(t.say, s.deliverables)
    ? [`ready: set \`deliverables\` and read the exact list back to the `
      + "client in `say`, line by line, in the same words (not shown: "
      + `${marketingScopeMissing(t.say, s.deliverables)
        .join(" | ")})`] : [])];
  problems.push(...marketingSaidTwice(st, t.say));
  // a refused turn still keeps what was sent back or taken back
  if (problems.length > 0) {
    return { ok: false, problems, kept: heldOver(st, f, t.asksBack) };
  }
  const scenario = marketingChatScenario({ floor: f.floor,
    service: st.service });
  const none = scenario === "new";
  const answered = new Set((t.floor ?? []).map((x) => x.field));
  const left = Object.fromEntries(Object.entries(f.prefilled)
    .filter(([k]) => !answered.has(k) || f.withdrawn.includes(k)));
  const listed = marketingLogoListed(st.service, s.deliverables, f.floor,
    sec.sector ?? st.sector);
  const next: MarketingIntakeChatState = { ...st,
    floor: marketingExamplesLine(f.floor, s.benchmarks, at),
    ...(f.declined ? { declined: f.declined } : {}),
    prefilled: left, readFrom: f.readFrom, sentBack: f.sentBack,
    ...(f.musts ? { musts: f.musts } : {}),
    ...(f.askedLogo ? { askedLogo: f.askedLogo } : {}),
    ...(f.permitUnclear ? { permitUnclear: f.permitUnclear } : {}),
    ...permitAsked(st, f.floor, t),
    askedBack: marketingAsking(st, f.sentBack, t.asksBack),
    brief: b.brief, scenario, ready: false,
    ...(sec.sector === undefined ? {} : { sector: sec.sector,
      sectorWords: sec.sectorWords ?? "",
      sectorNew: sec.sectorNew === true }),
    benchmarks: s.benchmarks,
    ...(s.assets ? { assetsMissing: s.assets } : {}),
    ...(listed ? { deliverables: listed } : {}),
    ...(bs.value ? { brandSource: bs.value } : {}),
    ...(t.noLogo === true && spoke(st) ? { noLogoConfirmedAt: at }
      : st.noLogoConfirmedAt ? { noLogoConfirmedAt: st.noLogoConfirmedAt }
        : {}),
    ...(written ? { positioning: written } : {}),
    ...(needs.needs ? { needs: needs.needs } : {}),
    ...(needs.materials.length > 0 ? { materials: needs.materials } : {}),
    briefVersion: st.briefVersion + (b.changed || s.changed
      || listed?.sha256 !== s.deliverables?.sha256
        && listed?.sha256 !== st.deliverables?.sha256
      || needs.changed || changedPositioning(st, pos.value) ? 1 : 0),
    study: none || f.site !== null ? null : st.study };
  const kept = withSettle(next);
  return { ok: true, state: kept, site: f.site,
    wantsReview: t.ready === true };
}

/** Where the permit was first asked for, while none is on record. */
const permitAsked = (st: MarketingIntakeChatState,
  floor: MarketingIntakeChatState["floor"], t: { asking?:
  string[] | undefined }) => t.asking?.includes("permits")
  && floor["permits"] === undefined && st.permitAsked === undefined
  ? { permitAsked: st.turns.length } : {};

/** What outlives a refused turn: the words a guard sent back, and an
 * answer the client took back, to confirm. */
function heldOver(st: MarketingIntakeChatState,
  f: ReturnType<typeof marketingFloorOf>, asksBack: string | undefined):
Partial<MarketingIntakeChatState> {
  const floor = { ...st.floor };
  const prefilled = { ...st.prefilled };
  for (const k of f.withdrawn) {
    floor[k] = f.floor[k]!;
    prefilled[k] = "read";
  }
  // a line confirmed in a refused turn is not recorded: it stays held
  for (const k of f.noted) floor[k] = f.floor[k]!;
  const unclear = f.permitUnclear;
  if (unclear) floor["permits"] = f.floor["permits"]!;
  const held = { ...st.sentBack, ...f.sentBack };
  const askedBack = marketingAsking(st, held, asksBack);
  return { ...(f.sentBack ? { sentBack: held } : {}),
    ...(f.musts ? { musts: f.musts } : {}),
    ...(f.askedLogo ? { askedLogo: f.askedLogo } : {}),
    ...(askedBack ? { askedBack } : {}),
    ...(unclear ? { permitUnclear: unclear } : {}),
    ...(f.withdrawn.length || f.noted.length || unclear
      ? { floor, prefilled } : {}) };
}

/** The client approves what it reads: the difference is read back. */
function unshown(say: string,
  p: MarketingIntakeChatState["positioning"]): string[] {
  const left = marketingPositioningUnshown(say, p);
  return left.length === 0 ? [] : ["ready: show the client in `say`, "
    + "in the same words, each line of why it is the stronger choice "
    + `(not shown: ${left.join(" | ")})`];
}

const changedPositioning = (st: MarketingIntakeChatState,
  p: MarketingIntakeChatState["positioning"]) => p !== undefined
  && JSON.stringify(p) !== JSON.stringify(st.positioning);

const SETTLE = new RegExp("still\\s+(to\\s+)?(settle|open|confirm)|to\\s+"
  + "settle|open\\s+(points|questions|items)|outstanding|unanswered|not"
  + "\\s+yet\\s+(answered|settled)|to\\s+be\\s+(answered|settled|"
  + "confirmed)", "i");

/** What the client has not answered yet, from the state itself. */
function owedOf(st: MarketingIntakeChatState): string[] {
  const out = [...marketingChatMissing(st),
    ...Object.keys(st.prefilled ?? {}).map((k) => `${k} (to confirm)`)];
  if (st.assetsMissing === undefined) out.push("assets");
  if (st.deliverables === undefined) out.push("deliverables");
  return [...new Set(out)];
}

/** The brief's "Still to settle" is the system's, never the agent's: it
 * lists only what the state shows unanswered, and is gone when nothing
 * is (the agent's own section of that kind is dropped). */
function withSettle(st: MarketingIntakeChatState):
MarketingIntakeChatState {
  const brief = Object.fromEntries(Object.entries(st.brief)
    .filter(([h]) => !SETTLE.test(h)));
  const owed = owedOf(st);
  if (owed.length > 0 && Object.keys(brief).length > 0) {
    brief[MARKETING_SETTLE] = `Not yet answered: ${
    owed.join(", ")}.`;
  }
  const same = JSON.stringify(brief) === JSON.stringify(st.brief);
  return same ? st : { ...st, brief, briefVersion: st.briefVersion + 1 };
}

/** The three guardrails of a turn, taken together. */
function scopeOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, said: boolean) {
  const bm = marketingScopeBenchmarks(st, t, said);
  const as = marketingScopeAssets(st, t, said);
  const dl = marketingScopeList(st, t, said);
  return { benchmarks: bm.value, assets: as.value,
    deliverables: dl.value,
    changed: bm.changed || as.changed || dl.changed,
    problems: [...bm.problems, ...as.problems,
      ...dl.problems] };
}
