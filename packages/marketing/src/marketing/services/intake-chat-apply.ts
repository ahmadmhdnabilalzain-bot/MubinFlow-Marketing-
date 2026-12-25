// What the code does with one turn of the intake agent (LEDGER 4le,
// 4lq): the agent says what it likes and writes the brief in its own
// headings; the code checks only the floor facts and the honesty of
// the turn, and refuses with the reason when it must. A refused turn
// changes nothing.
import { marketingSectorListShown } from "./intake-chat-shown";
import {
  marketingArabicChatFaults,
} from "@payroll/marketing-arabic-gate/chat";
import {
  MARKETING_INTAKE_FIELDS, MarketingBrandSource, marketingLogoSignProblems,
  MarketingSector,
  marketingSectorIsNew, type MarketingAssetsMissing,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatAddress, marketingChatClean, marketingChatKeep,
  marketingChatMissing, marketingChatScenario,
} from "./intake-chat-fields";
import { marketingIntakeKnown } from "./intake-chat-sets";
import {
  marketingIntakeLine, marketingLineLeftOutRefusal, marketingLineRefusal,
  marketingReopened,
} from "./intake-lines";
import { marketingLogoListed } from "./intake-logo";
import {
  marketingPositioningTaken, marketingPositioningUnshown,
} from "./intake-chat-positioning";
import {
  marketingScopeAssets, marketingScopeBenchmarks, marketingScopeDirection,
  marketingScopeList, marketingScopeMissing, marketingScopeReadBack,
} from "./intake-chat-scope";

import { marketingWords } from "./chat-words";
import {
  marketingNeedsTaken, type MarketingMaterialClaim,
} from "./intake-needs";
/** What the chat record holds of one field (the contract's ceilings):
 * a longer one is sent back to the agent, never cut. */
const VALUE_HELD = 600;
const HEADING_HELD = 60;
const SECTION_HELD = 2000;
const SECTOR_HELD = 300;
const tooLong = (what: string, max: number) =>
  `${what} is longer than ${max} characters: say it in ${max} or less, `
  + "or split it, and leave nothing out";

/** What one turn of the agent says and learns. */
export type MarketingIntakeAgentTurn = {
  /** What the client reads: a question, a summary, anything. */
  say: string;
  /** To the reviewer, while its points are open: what was changed. */
  words?: string | undefined;
  /** Answers the client gave, each against its field in the service's
   * question set (contact, sector, site ...). */
  floor?: { field: string; value: string;
    /** The line's own reason lets it be left out; `value` says it. */
    notNeeded?: boolean | undefined }[] | undefined;
  /** What the client just said of their business, or what they will not
   * have, that no field holds: kept in their profile (4zq). */
  remember?: string[] | undefined;
  /** The reference sites the client named so far, with what they like
   * about each (the whole list; it replaces the last). */
  benchmarks?: { url?: string | undefined; handle?: string | undefined;
    platform?: string | undefined; like: string }[] | undefined;
  /** The style direction the client picked when it named no sites. */
  directionPick?: string | undefined;
  /** Which of copy, photos and logo the client does not have. */
  assets?: MarketingAssetsMissing | undefined;
  /** The exact deliverable list, one line each; read back in `say`. */
  deliverables?: string[] | undefined;
  /** The draft brief: a heading and the agent's text under it. */
  brief?: { heading: string; text: string }[] | undefined;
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

const spoke = (st: MarketingIntakeChatState) =>
  st.turns.some((t) => t.from === "client");

const closeRefusal = (st: MarketingIntakeChatState, field: string,
  v: string) => marketingLineRefusal(
  marketingIntakeLine(st.service, field)!, v);

function floorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const out = new Set(st.notNeeded ?? []);
  const problems: string[] = [];
  let site: string | null = null;
  const siteKept = MARKETING_INTAKE_FIELDS[st.service].site;
  for (const f of t.floor ?? []) {
    const known = marketingIntakeKnown(st.service).includes(f.field);
    const v = marketingWords(f.value);
    if (!spoke(st)) problems.push("nothing is recorded before the client "
      + "speaks");
    else if (!known) problems.push(`"${f.field}" is not a field of the `
      + "questions; write it in the brief");
    else if (f.notNeeded === true) {
      const no = marketingLineLeftOutRefusal(
        marketingIntakeLine(st.service, f.field)!, st.sector);
      if (no) problems.push(no);
      else { out.add(f.field); delete floor[f.field]; }
    } else if (v === "") problems.push(`"${f.field}" has no value`);
    else if (v.length > VALUE_HELD) problems.push(tooLong(f.field,
      VALUE_HELD));
    else if (closeRefusal(st, f.field, v)) {
      problems.push(closeRefusal(st, f.field, v)!);
    } else if (f.field === "site" && siteKept) {
      const a = v.toLowerCase() === "none" ? "none"
        : marketingChatAddress(v);
      if (!a) problems.push(`site is a web address, or exactly the word `
        + `none when the client has no website (you wrote "${v.slice(0,
          60)}")`);
      else {
        if (a !== "none" && a !== st.floor["site"]?.value) site = a;
        floor["site"] = { value: a, at };
      }
    } else floor[f.field] = { value: v, at };
    if (floor[f.field] !== undefined) out.delete(f.field);
  }
  const given = new Set((t.floor ?? []).map((x) => x.field));
  const re = marketingReopened(st.service, st.floor, floor, given);
  for (const x of re.opened) out.delete(x);
  return { floor: re.floor, notNeeded: [...out], problems, site };
}

function briefOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  const brief = { ...st.brief };
  const problems: string[] = [];
  let changed = false;
  for (const b of t.brief ?? []) {
    const h = marketingWords(b.heading);
    const x = marketingChatKeep(b.text);
    if (h === "" || x === "") continue;
    if (h.length > HEADING_HELD) {
      problems.push(tooLong("a heading of the brief", HEADING_HELD));
    } else if (x.length > SECTION_HELD) {
      problems.push(tooLong(`the brief's "${h}"`, SECTION_HELD));
    } else if (brief[h] !== x) { brief[h] = x; changed = true; }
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
  if (words.length > SECTOR_HELD) {
    problems.push(tooLong("sector words", SECTOR_HELD));
  }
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
  t: MarketingIntakeAgentTurn, at: string):
{ ok: true; state: MarketingIntakeChatState; site: string | null;
  wantsReview: boolean }
| { ok: false; problems: string[] } {
  const f = floorOf(st, t, at);
  const b = briefOf(st, t);
  const bs = brandOf(st, t);
  const early = siteFirst(st, f.floor, t);
  const sec = sectorOf(st, t);
  const s = scopeOf(st, t, spoke(st));
  const pos = marketingPositioningTaken({ ...st, floor: f.floor },
    t.positioning);
  const written = pos.value ?? st.positioning;
  const needs = marketingNeedsTaken(st, t, at);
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
  if (problems.length > 0) return { ok: false, problems };
  const scenario = marketingChatScenario({ floor: f.floor,
    service: st.service });
  const none = scenario === "new";
  const answered = new Set((t.floor ?? []).map((x) => x.field));
  const left = Object.fromEntries(Object.entries(st.prefilled ?? {})
    .filter(([k]) => !answered.has(k)));
  const listed = marketingLogoListed(st.service, s.deliverables, f.floor,
    sec.sector ?? st.sector);
  const next: MarketingIntakeChatState = { ...st, floor: f.floor,
    prefilled: left,
    ...(f.notNeeded.length > 0 || st.notNeeded
      ? { notNeeded: f.notNeeded } : {}),
    brief: b.brief, scenario, ready: false,
    ...(sec.sector === undefined ? {} : { sector: sec.sector,
      sectorWords: sec.sectorWords ?? "",
      sectorNew: sec.sectorNew === true }),
    benchmarks: s.benchmarks,
    ...(s.direction ? { directionPicked: s.direction } : {}),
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

/** The client approves what it reads: the difference is read back. */
function unshown(say: string,
  p: MarketingIntakeChatState["positioning"]): string[] {
  const left = marketingPositioningUnshown(say, p);
  return left.length === 0 ? [] : ["ready: show the client in `say`, "
    + "in the same words, each line of why it is the stronger choice "
    + `(not shown: ${left.join(" | ").slice(0, 200)})`];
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
  if (st.benchmarks.length === 0 && st.directionPicked === undefined) {
    out.push("references");
  }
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
    brief["Still to settle"] = `Not yet answered: ${
    owed.join(", ")}.`;
  }
  const same = JSON.stringify(brief) === JSON.stringify(st.brief);
  return same ? st : { ...st, brief, briefVersion: st.briefVersion + 1 };
}

/** The three guardrails of a turn, taken together. */
function scopeOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, said: boolean) {
  const bm = marketingScopeBenchmarks(st, t, said);
  const dr = marketingScopeDirection(st, t, said);
  const as = marketingScopeAssets(st, t, said);
  const dl = marketingScopeList(st, t, said);
  return { benchmarks: bm.value, direction: dr.value, assets: as.value,
    deliverables: dl.value,
    changed: bm.changed || dr.changed || as.changed || dl.changed,
    problems: [...bm.problems, ...dr.problems, ...as.problems,
      ...dl.problems] };
}
