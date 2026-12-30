// Where a client mends what holds payment (LEDGER 5dp): an unfiled
// form on the form's own page, a short list in the service's chat.
import { chatRouteOf } from "./service-chats";

const FORM_PAGE: Record<string, string> = {
  "organic-social": "/start/social", "search-optimisation": "/start/seo",
  "paid-social": "/start/ads" };

/** The codes of a list or form still owed: one line, one link. */
export const owesAnswers = (code: string | null): boolean =>
  code === "list-not-complete" || code === "form-not-filled";

export function payMend(code: string, service: string,
  order: string): string {
  const form = code === "form-not-filled" ? FORM_PAGE[service] : undefined;
  return form ? `${form}?order=${encodeURIComponent(order)}`
    : chatRouteOf(service) ?? "/client/chat";
}

/** Under the sentence of held money: the chat that takes what the
 * client can still bring; none where only our team can move it. */
export function heldMend(o: { id: string; service?: string | undefined;
  orderedServices?: readonly string[] | undefined;
  held?: { missing?: boolean | undefined } | undefined }): string | null {
  if (!o.held?.missing) return null;
  return payMend("list-not-complete",
    o.service ?? o.orderedServices?.[0] ?? "", o.id);
}
