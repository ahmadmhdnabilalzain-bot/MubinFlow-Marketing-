// The talk behind a handed-over chat's one later message: the chat agent
// asks, the Account Manager writes. Its own tick asks it, no other clock.
import {
  marketingSaid, marketingTalkOpen, type MarketingTalk,
} from "@payroll/engine/marketing";

export const MARKETING_HANDED_WRITER = "account-manager";
export const MARKETING_HANDED_PASSER = "client-onboarding";

export const marketingHandedTalkId = (order: string, turn: number) =>
  `handed-${order}-${turn}`.replace(/[^\w.-]/g, "-");

export const marketingHandedTalk = (t: { channel?: string | undefined;
  id: string }) =>
  t.channel === "intake-watch" && t.id.startsWith("handed-");

export const marketingHandedOpened = (client: string, order: string,
  turn: number, theirs: string, at: string): MarketingTalk =>
  marketingTalkOpen({
  id: marketingHandedTalkId(order, turn), client,
  channel: "intake-watch", opener: MARKETING_HANDED_PASSER,
  to: MARKETING_HANDED_WRITER,
  // what the client last wrote, in their own words
  question: marketingSaid(theirs) }, at);
