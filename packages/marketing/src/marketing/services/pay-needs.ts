// What is still needed before payment, from the record alone: the chat
// page lists it beside the talk, and the seat is given it as facts.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeLine, marketingLicenceUnheld,
  marketingLinesMissing } from "./intake-lines";

type State = MarketingIntakeChatState;

/** The lines listed although no must is open on them yet. */
const ALWAYS = ["licence", "logoFiles"];

/** Each line still needed: the open musts, and the licence and logo the
 * order cannot be paid without. */
export function marketingPayNeeds(st: State): string[] {
  if (!st.turns.some((t) => t.from === "client")) return [];
  const musts = Object.entries(st.musts ?? {})
    .filter(([, m]) => !m.closed).map(([line]) => line);
  return [...new Set([
    ...marketingLinesMissing(st).filter((f) => ALWAYS.includes(f)),
    ...(marketingLicenceUnheld(st) ? ["licence"] : []), ...musts])];
}

/** The short name of a line, as our list of questions holds it. */
export const marketingPayNeedName = (st: State, line: string) =>
  [marketingIntakeLine(st.service, line)?.what ?? line].flat().join(" ");
