// What the code does with one turn of the intake agent (LEDGER 4le,
// 4lq): the agent says what it likes and writes the brief in its own
// headings; the code checks only the floor facts and the honesty of
// the turn, and refuses with the reason when it must. A refused turn
// changes nothing.
import {
  marketingArabicChatFaults,
} from "@payroll/marketing-arabic-gate/chat";
import {
  MARKETING_INTAKE_FLOOR, MarketingBrandSource,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingChatAddress, marketingChatClean, marketingChatKeep,
  marketingChatScenario,
} from "./intake-chat-fields";

/** What one turn of the agent says and learns. */
export type MarketingIntakeAgentTurn = {
  /** What the client reads: a question, a summary, anything. */
  say: string;
  /** Floor facts the client gave: contact, language, site. */
  floor?: { field: string; value: string }[] | undefined;
  /** The draft brief: a heading and the agent's text under it. */
  brief?: { heading: string; text: string }[] | undefined;
  /** Whether the client has a brand (LEDGER 4lu). */
  brandSource?: unknown;
  /** The client said it has no logo (needed for brand none on an
   * upgrade). */
  noLogo?: boolean | undefined;
  /** The agent holds that the brief is enough to be reviewed. */
  ready?: boolean | undefined;
};

/** LEDGER 4me: a reply in Arabic passes the engine's checks before it
 * is sent; what it breaks goes back to the agent as the notice. */
const arabicFaults = (say: string) => marketingArabicChatFaults(say)
  .map((f) => `Arabic in your reply: ${f}`);

const spoke = (st: MarketingIntakeChatState) =>
  st.turns.some((t) => t.from === "client");

function floorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const problems: string[] = [];
  let site: string | null = null;
  for (const f of t.floor ?? []) {
    const known = (MARKETING_INTAKE_FLOOR as readonly string[])
      .includes(f.field);
    const v = marketingChatClean(f.value, 600);
    if (!spoke(st)) problems.push("nothing is recorded before the client "
      + "speaks");
    else if (!known) problems.push(`"${f.field}" is not a floor fact; `
      + "write it in the brief");
    else if (v === "") problems.push(`"${f.field}" has no value`);
    else if (f.field === "site") {
      const a = v.toLowerCase() === "none" ? "none"
        : marketingChatAddress(v);
      if (!a) problems.push("site is an address or none");
      else {
        if (a !== "none" && a !== st.floor["site"]?.value) site = a;
        floor["site"] = { value: a, at };
      }
    } else floor[f.field] = { value: v, at };
  }
  return { floor, problems, site };
}

function briefOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  const brief = { ...st.brief };
  let changed = false;
  for (const b of t.brief ?? []) {
    const h = marketingChatClean(b.heading, 60);
    const x = marketingChatKeep(b.text, 2000);
    if (h === "" || x === "") continue;
    if (brief[h] !== x) { brief[h] = x; changed = true; }
  }
  const problems = Object.keys(brief).length > 60
    ? ["at most 60 headings in the brief"] : [];
  return { brief, changed, problems };
}

/** LEDGER 4lz: whether the client has a website is settled first. Until
 * `site` is recorded no brief item, brand or ready is taken. */
function siteFirst(floor: MarketingIntakeChatState["floor"],
  t: MarketingIntakeAgentTurn) {
  if (floor["site"] !== undefined) return [] as string[];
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
  const early = siteFirst(f.floor, t);
  const problems = [...(marketingChatClean(t.say, 4000) === ""
    ? ["say is empty"] : []), ...arabicFaults(t.say), ...f.problems,
  ...b.problems, ...bs.problems, ...early];
  if (problems.length > 0) return { ok: false, problems };
  const scenario = marketingChatScenario({ floor: f.floor });
  const none = scenario === "new";
  const next: MarketingIntakeChatState = { ...st, floor: f.floor,
    brief: b.brief, scenario, ready: false,
    ...(bs.value ? { brandSource: bs.value } : {}),
    ...(t.noLogo === true && spoke(st) ? { noLogoConfirmedAt: at }
      : st.noLogoConfirmedAt ? { noLogoConfirmedAt: st.noLogoConfirmedAt }
        : {}),
    briefVersion: st.briefVersion + (b.changed ? 1 : 0),
    study: none || f.site !== null ? null : st.study };
  return { ok: true, state: next, site: f.site,
    wantsReview: t.ready === true };
}
