// Who buys and why the client is stronger, inside the intake chat
// (LEDGER 4zd, 4ze): the research run once before the brief is written,
// the one follow-up a vague answer gets, and the positioning the agent
// writes, held to its sources and shown to the client before Approve.
import { marketingNoTry } from "./chat-silence";
import {
  MARKETING_POSITIONING_FIELDS, MarketingPositioning,
  marketingAnswerVague, marketingPositioningFaults,
  MarketingPositioningResearch, marketingWebSource,
  type MarketingIntakeChatState, type MarketingPositioningFinding,
} from "@payroll/contract";
import { marketingChatClean } from "./intake-chat-fields";

type State = MarketingIntakeChatState;

/** The limits of what is kept or sent back. */
const DAY_CHARS = 10;
const WHY_MAX = 400;
const SOURCE_MAX = 700;
const ISSUES_SHOWN = 3;

/** What the research step is told about the client. */
export type MarketingResearchInput = {
  service: State["service"]; sector: string; sectorWords: string;
  answers: Record<string, string>; siteFacts: string[];
  siteAddress?: string | undefined };
export type MarketingPositioningResearcher =
  (i: MarketingResearchInput) => Promise<MarketingPositioningResearch>;

/** Research can start: the trade and what is sold are both known. */
export const marketingNeedsResearch = (st: State): boolean =>
  st.research === undefined && st.sector !== undefined
  && st.floor["offer"] !== undefined;

export function marketingResearchInput(st: State):
MarketingResearchInput {
  const site = st.floor["site"]?.value;
  return { service: st.service, sector: st.sector ?? "",
    sectorWords: st.sectorWords ?? "",
    answers: Object.fromEntries(Object.entries(st.floor)
      .map(([k, v]) => [k, v.value])),
    siteFacts: (st.study?.findings ?? []).map((f) => f.fact),
    ...(site && site !== "none" ? { siteAddress: site } : {}) };
}

/** Runs the research; a failure is kept as such, never retried and
 * never filled with anything made up. */
export async function marketingResearched(
  research: MarketingPositioningResearcher, st: State, at: string):
  Promise<State> {
  const day = at.slice(0, DAY_CHARS);
  try {
    const found = MarketingPositioningResearch.parse(
      await research(marketingResearchInput(st)));
    return { ...st, research: found };
  } catch (e) {
    // no answer is no failed research: the chat asks again
    if (marketingNoTry(e)) throw e;
    const why = e instanceof Error ? e.message : String(e);
    return { ...st, research: { at: day, findings: [], names: [],
      failed: marketingChatClean(why) || "the research failed" } };
  }
}

/** The findings as the agent reads them, each with its source string. */
export const marketingResearchShown = (st: State) =>
  (st.research?.findings ?? []).map((f: MarketingPositioningFinding) =>
    ({ kind: f.kind, say: f.say, source: marketingWebSource(f) }));

const ASKED = new Set<string>(MARKETING_POSITIONING_FIELDS);

/** The questions this turn answered vaguely and not yet followed up. */
export function marketingVagueNew(st: State,
  floor: { field: string; value: string }[] = []): string[] {
  const done = new Set(st.followedUp ?? []);
  return [...new Set(floor.filter((f) => ASKED.has(f.field)
    && !done.has(f.field) && marketingAnswerVague(f.value))
    .map((f) => f.field))];
}

/** What the agent is told to do about a vague answer, once. */
export const marketingVagueNotice = (fields: string[]): string =>
  `the answer to ${fields.join(", ")} is too general to write from. Ask `
  + "ONE friendly follow-up in `say`, with two or three suggested answers "
  + "for this trade taken from `research`, and say the client may simply "
  + "pick one or say it in their own words. Never refuse, never insist. "
  + "If they cannot say, you propose it from the research and they "
  + "confirm it with the brief.";

// names the question a line came from: matches "client:buyer", rejects
// "client: we are new"
const ASK_SOURCE = /^client:\s*(\w+)\s*$/;

/** A source `client:<field>` becomes the client's own answer. */
function sourced(st: State, source: string, problems: string[]): string {
  const m = ASK_SOURCE.exec(source);
  if (!m) return source;
  const answer = st.floor[m[1]!]?.value;
  if (answer === undefined) {
    problems.push(`positioning cites "${m[1]}", which the client has `
      + "not answered");
    return source;
  }
  return `client: ${answer}`.slice(0, SOURCE_MAX);
}

const PARTS = ["today", "cost", "difference", "access", "proof",
  "notYet"] as const;

/** The agent's positioning with its sources filled in, or why not. */
export function marketingPositioningTaken(st: State, raw: unknown):
{ value?: MarketingPositioning; problems: string[] } {
  if (raw === undefined) return { problems: [] };
  const problems: string[] = [];
  const p = MarketingPositioning.safeParse(raw);
  if (!p.success) {
    return { problems: [`positioning is not its shape: ${p.error.issues
      .slice(0, ISSUES_SHOWN).map((i) => `${i.path.join(".")} ${i.message}`)
      .join("; ")}`] };
  }
  const filled = PARTS.flatMap((k) => {
    const l = p.data[k];
    return l ? [[k, l.map((x) => ({ say: x.say,
      source: sourced(st, x.source, problems) }))] as const] : [];
  });
  const buyer = { ...p.data.buyer,
    source: sourced(st, p.data.buyer.source, problems) };
  return { value: { ...p.data, ...Object.fromEntries(filled), buyer },
    problems };
}

// an answer that holds nothing back: matches "nothing" and "all ready",
// rejects "the app is not on a store"
const HELD_BACK = /^(no|none|nothing|all (is )?ready)\b/i;

/** Why the positioning does not stand yet; [] when it does. */
export function marketingPositioningProblems(st: State): string[] {
  const p = st.positioning;
  if (!p) {
    return ["no positioning: write `positioning` (buyer, today, cost, "
      + "difference, proof, notYet) from the client's answers "
      + "(source client:<field>) and the `research` findings (their "
      + "source exactly)"];
  }
  const held = st.floor["notReady"]?.value;
  const owed = held && !HELD_BACK.test(held) && p.notYet.length === 0
    ? [`notYet is missing: the client said "${held}" is not ready`] : [];
  return [...marketingPositioningFaults(p, { research: st.research }),
    ...owed].map((f) => `positioning: ${f}`);
}

// what is no letter or digit: matches ", " and "!", rejects "a1"
const NOT_WORD = /[^\p{L}\p{N}]+/gu;
const squash = (s: string) => s.normalize("NFKC").toLowerCase()
  .replace(NOT_WORD, " ").trim();

/** The difference lines the read-back does not show the client. */
export function marketingPositioningUnshown(say: string,
  p: MarketingPositioning | undefined): string[] {
  const flat = ` ${squash(say)} `;
  return (p?.difference ?? []).map((l) => l.say)
    .filter((l) => !flat.includes(` ${squash(l)} `));
}
