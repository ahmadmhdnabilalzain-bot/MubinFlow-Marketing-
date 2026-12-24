// LEDGER 4pi: the client is never shown a list of the sectors we cover.
// A reply may name their own trade and a neighbour or two; four or more
// of our sector names in one reply is a list.
import { MARKETING_SECTORS } from "@payroll/contract";

const LIST_FROM = 4;
const named = (say: string) => MARKETING_SECTORS.filter((id) =>
  new RegExp(`\\b${id.replace(/-/g, "[ -](?:and[ -])?")}\\b`, "i")
    .test(say));

export function marketingSectorListShown(say: string): string[] {
  return named(say).length < LIST_FROM ? [] : ["ask what the business "
    + "does in an open question, never a list of sectors (4pi)"];
}
