// The answers one turn of the intake agent records (LEDGER 4le, 5dq):
// each against its line of the list, closed only with what counts as in
// hand, and what a changed line touches opened again.
import {
  MARKETING_INTAKE_FIELDS, MarketingClientWord,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import { marketingClientRead } from "./client-word";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import { marketingChatAddress } from "./intake-chat-fields";
import { marketingIntakeKnown } from "./intake-chat-sets";
import {
  marketingIntakeLine, marketingLineRefusal,
  marketingReopened,
} from "./intake-lines";
import { marketingWords } from "./chat-words";

/** What the chat record holds of one field (the contract's ceiling): a
 * longer one is sent back to the agent, never cut. */
const VALUE_HELD = 600;
export const tooLong = (what: string, max: number) =>
  `${what} is longer than ${max} characters: say it in ${max} or less, `
  + "or split it, and leave nothing out";

export const marketingIntakeSpoke = (st: MarketingIntakeChatState) =>
  st.turns.some((t) => t.from === "client");

const closeRefusal = (st: MarketingIntakeChatState, field: string,
  v: string) => marketingLineRefusal(
  marketingIntakeLine(st.service, field)!, v);

type Given = NonNullable<MarketingIntakeAgentTurn["floor"]>[number];

/** A consent line: the declared answer of the client's latest message.
 * Missing or wrong, it says why; else yes, no or unclear. */
function consentOf(st: MarketingIntakeChatState, f: Given) {
  const w = MarketingClientWord.safeParse({ answer: f.answer,
    words: f.words, question: f.question });
  const why = (x: string) => ({ ok: false as const,
    problem: `"${f.field}": ${x}` });
  if (!w.success) {
    return why("is a consent: give `answer` (yes, no or unclear), `words` "
      + "(the client's whole message) and `question` (yours that it "
      + "answers)");
  }
  const r = marketingClientRead(st.turns, w.data);
  if (!r.ok) return why(r.why);
  if (!r.latest) return why("the client has written since: read the latest");
  return { ok: true as const, answer: r.answer, words: w.data.words };
}

/** The answers of one turn, checked against their lines. */
export function marketingFloorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const problems: string[] = [];
  let site: string | null = null;
  const said = String(st.turns.map((x) => x.from).lastIndexOf("client"));
  const siteKept = MARKETING_INTAKE_FIELDS[st.service].site;
  const declined = { ...st.declined };
  for (const f of t.floor ?? []) {
    const known = marketingIntakeKnown(st.service).includes(f.field);
    const v = marketingWords(f.value);
    if (!marketingIntakeSpoke(st)) {
      problems.push("nothing is recorded before the client speaks");
    } else if (!known) problems.push(`"${f.field}" is not a field of the `
      + "questions; write it in the brief");
    else if (v === "") problems.push(`"${f.field}" has no value`);
    else if (v.length > VALUE_HELD) problems.push(tooLong(f.field,
      VALUE_HELD));
    else if (marketingIntakeLine(st.service, f.field)?.answer === "consent") {
      const c = consentOf(st, f);
      if (!c.ok) { problems.push(c.problem); continue; }
      const may = marketingIntakeLine(st.service, f.field)!.mayRefuse;
      const refusal = c.answer === "yes"
        ? closeRefusal(st, f.field, v) : undefined;
      if (refusal) problems.push(refusal);
      else if (c.answer === "yes") {
        floor[f.field] = { value: v, at, said };
        delete declined[f.field];
      } else {
        // not given: an earlier yes goes too, and the line stays open
        delete floor[f.field];
        if (c.answer === "no") {
          declined[f.field] = { value: c.words, at, said };
          // a line the client may turn down closes as the no it is
          if (may === true) floor[f.field] = { value: "no", at, said };
        }
      }
    } else if (closeRefusal(st, f.field, v)) {
      problems.push(closeRefusal(st, f.field, v)!);
    } else if (f.field === "site" && siteKept) {
      const a = v.toLowerCase() === "none" ? "none"
        : marketingChatAddress(v);
      if (!a) problems.push(`site is a web address, or exactly the word `
        + `none when the client has no website (you wrote "${v.slice(0,
          60)}")`);
      else {
        if (a !== "none" && a !== st.floor["site"]?.value) site = a;
        floor["site"] = { value: a, at, said };
      }
    } else floor[f.field] = { value: v, at, said };
  }
  const given = new Set((t.floor ?? []).map((x) => x.field));
  const re = marketingReopened(st.service, st.floor, floor, given);
  return { floor: re.floor, problems, site,
    declined: Object.keys(declined).length > 0 || st.declined
      ? declined : undefined };
}
