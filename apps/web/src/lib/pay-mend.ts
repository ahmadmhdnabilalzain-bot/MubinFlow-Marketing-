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
