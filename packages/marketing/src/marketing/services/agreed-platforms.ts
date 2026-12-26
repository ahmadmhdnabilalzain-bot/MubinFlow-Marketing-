// The platforms a client said yes to for one order: the one place the
// sign-in gates and the scheduler's links read them. A form rewritten
// later adds nothing: that needs the reopened line and a new yes in the
// chat. The caller checks first that the order is paid.
// SWITCHES HERE to the client-brief v1 artifact of the order (its hash
// is the order's briefYes) once that is joined; until then the chat
// record and the filed form, as they stood at the yes, stand for it.
import { marketingChatKey } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingBriefHash } from "./intake-chat-brief";

export type MarketingAgreedForm = { platforms?: { platform: string }[] };

/** The platform names of the order's yes; none when there is no yes to
 * the brief as it is, or the chat has gone on to another order. `filed`
 * answers the form filed from a page, when the chat holds no copy, only
 * as it stood at the time of the yes. */
export async function marketingAgreedPlatforms(
  store: Pick<MarketingStore, "get">, client: string,
  service: "organic-social" | "paid-social", order: string,
  filed: (yesAt: string) => Promise<MarketingAgreedForm | undefined>):
  Promise<string[]> {
  const r = await store.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!r.ok) return [];
  const chat = r.record;
  const yes = chat.briefYes;
  if (chat.order !== order || yes?.order !== order
    || yes.hash !== marketingBriefHash(chat)) return [];
  const form = chat.orderForm
    ? chat.orderForm as MarketingAgreedForm : await filed(yes.at);
  return form?.platforms?.map((p) => p.platform) ?? [];
}
