// The platforms a client said yes to for one order: the one place the
// sign-in gates and the scheduler's links read them. Each order keeps its
// own yes, so buying a service again takes nothing from an order still
// running; a reopen takes the order's yes away until the new one. A form
// rewritten later adds nothing. The caller checks first that the order
// is paid.
// SWITCHES HERE to the client-brief v1 artifact of the order (its hash
// is the order's briefYes) once that is joined; until then the yes on
// the order and the filed form stand for it.
import { marketingChatKey } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingBriefHash } from "./intake-chat-brief";
import { marketingFormPlatforms } from "./intake-chat-yes";

export type MarketingAgreedForm = { platforms?: { platform: string }[] };

/** The platform names of the order's yes. An order with no yes kept on
 * it (the plan was chosen again after the yes) is read from the chat,
 * while the chat is still this order's and unchanged since. `filed`
 * answers the form filed from a page, when the yes holds no copy, only
 * as it stood at the time of the yes. */
export async function marketingAgreedPlatforms(
  store: Pick<MarketingStore, "get">, client: string,
  service: "organic-social" | "paid-social", order: string,
  filed: (yesAt: string) => Promise<MarketingAgreedForm | undefined>):
  Promise<string[]> {
  const kept = await store.get(client, "signup-order", order);
  const own = kept.ok ? kept.record.briefYes : undefined;
  if (own) {
    return own.platforms
      ?? marketingFormPlatforms(await filed(own.at)) ?? [];
  }
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!r.ok) return [];
  const chat = r.record;
  const yes = chat.briefYes;
  if (chat.order !== order || yes?.order !== order
    || yes.hash !== marketingBriefHash(chat)) return [];
  return marketingFormPlatforms(chat.orderForm ?? await filed(yes.at))
    ?? [];
}
