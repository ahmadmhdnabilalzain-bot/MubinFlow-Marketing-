// The second reader of a client's consent, as the server holds it; none
// where the host has no chat agents, and then what was said stays held.
import type { MarketingSecondSeat } from "@payroll/marketing/marketing";
import { chatOn } from "./chat-on";
import { loadServer } from "./load";

export async function secondSeat():
  Promise<MarketingSecondSeat | undefined> {
  if (!chatOn()) return undefined;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return m.runnerSecondSeatOf();
}
