// The answers one turn of the intake agent records (LEDGER 4le, 5dq):
// each against its line of the list, closed only with what counts as in
// hand, and what a changed line touches opened again.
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

export const tooLong = (what: string, max: number) =>
  `${what} is longer than ${max} characters: say it in ${max} or less, `
  + "or split it, and leave nothing out";

export const marketingIntakeSpoke = (st: MarketingIntakeChatState) =>
  st.turns.some((t) => t.from === "client");

const closeRefusal = (st: MarketingIntakeChatState, field: string,
  v: string) => marketingLineRefusal(
  marketingIntakeLine(st.service, field)!, v);

/** The answers of one turn, checked against their lines. */
export function marketingFloorOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const floor = { ...st.floor };
  const problems: string[] = [];
  let site: string | null = null;
  const said = String(st.turns.map((x) => x.from).lastIndexOf("client"));
  const siteKept = MARKETING_INTAKE_FIELDS[st.service].site;
  for (const f of t.floor ?? []) {
    const known = marketingIntakeKnown(st.service).includes(f.field);
    const v = marketingWords(f.value);
    if (!marketingIntakeSpoke(st)) {
      problems.push("nothing is recorded before the client speaks");
    } else if (!known) problems.push(`"${f.field}" is not a field of the `
      + "questions; write it in the brief");
<<<<<<< HEAD
    else if (v === "") problems.push(`"${f.field}" has no value`);
    else if (v.length > VALUE_HELD) problems.push(tooLong(f.field,
      VALUE_HELD));
=======
    else if (f.notNeeded === true) {
      const no = marketingLineLeftOutRefusal(
        marketingIntakeLine(st.service, f.field)!, st.sector);
      if (no) problems.push(no);
      else { out.add(f.field); delete floor[f.field]; }
    } else if (v === "") problems.push(`"${f.field}" has no value`);
>>>>>>> origin/claude/w-no-limits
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
