// The answers one turn of the intake agent records (LEDGER 4le, 5dq):
// each against its line of the list, closed only with what counts as in
// hand, and what a changed line touches opened again.
import {
  MARKETING_POSITIONING_FIELDS, marketingAnswerVague,
} from "@payroll/contract";
import {
  MARKETING_INTAKE_FIELDS, type MarketingIntakeChatState,
} from "@payroll/contract";
import type { MarketingIntakeAgentTurn } from "./intake-chat-apply";
import { marketingChatAddress } from "./intake-chat-fields";
import { marketingFoundTaken } from "./intake-chat-found";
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

const ASKED = new Set<string>(MARKETING_POSITIONING_FIELDS);

/** A story is counted in the client's own words (5dv); a thin answer
 * stays open, however often it comes. */
function closeRefusal(st: MarketingIntakeChatState, field: string,
  v: string, own: string) {
  const q = marketingIntakeLine(st.service, field)!;
  if (ASKED.has(field) && marketingAnswerVague(v)) {
    return `"${field}" is too general: say what you have and ask for `
      + "exactly what is missing, with two answers from research";
  }
  return marketingLineRefusal(q, q.minWords ? own : v);
}

/** The answers of one turn, checked against their lines. */
export function marketingFloorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const problems: string[] = [];
  let site: string | null = null;
  // the whole of the client's last word: a long message and a file
  // are kept as several turns
  const after = st.turns.map((x) => x.from !== "client").lastIndexOf(true);
  const latest = st.turns.map((_, n) => n).slice(after + 1);
  const siteKept = MARKETING_INTAKE_FIELDS[st.service].site;
  for (const f of t.floor ?? []) {
    const known = marketingIntakeKnown(st.service).includes(f.field);
    const v = marketingWords(f.value);
    const from = f.from?.length ? f.from : latest;
    const said = from.join(",");
    const own = from.map((n) => st.turns[n]).filter((x) => x?.from
      === "client").map((x) => x!.text).join(" ");
    if (!marketingIntakeSpoke(st)) {
      problems.push("nothing is recorded before the client speaks");
    } else if (f.from && from.some((n) =>
      st.turns[n]?.from !== "client")) {
      problems.push(`"${f.field}": ${said} is not a message of the client`);
    } else if (!known) problems.push(`"${f.field}" is not a field of the `
      + "questions; write it in the brief");
    // already in hand under its own message: said again, not asked again
    else if (st.floor[f.field]?.value === v
      && st.floor[f.field]?.said !== undefined) continue;
    else if (v === "") problems.push(`"${f.field}" has no value`);
    else if (v.length > VALUE_HELD) problems.push(tooLong(f.field,
      VALUE_HELD));
    else if (closeRefusal(st, f.field, v, own)) {
      problems.push(closeRefusal(st, f.field, v, own)!);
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
  const seen = marketingFoundTaken(st, t, re.floor, at);
  return { floor: seen.floor, prefilled: seen.prefilled,
    readFrom: seen.readFrom, problems: [...problems, ...seen.problems],
    site };
}
