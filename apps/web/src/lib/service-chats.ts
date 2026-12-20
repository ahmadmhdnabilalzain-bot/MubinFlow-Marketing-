// The services of the module and where each one's own chat is: read
// from org/service-chats.json, the one map the change guard (LEDGER
// 4rk), the chat page and the support page all use.
import { marketingGatePairs } from "@payroll/contract";
import map from "../../../../org/service-chats.json";

/** `launch`: one of the five that launch together (4rw), each with its
 * own chat, `route`. `open`: a client can order it now (sign-up).
 * `intake`: the intake question set its chat uses. UGC, photography and
 * videography come later: no chat, no route. */
export type ServiceChat = { id: string; name: { en: string; ar: string };
  route: string | null; launch: boolean; open: boolean;
  intake: string | null };

export const SERVICE_CHATS: readonly ServiceChat[] = marketingGatePairs(
  "data-service-chats", map.services);

/** One service's entry, or null when the module has no such service. */
export const serviceChat = (id: string): ServiceChat | null =>
  SERVICE_CHATS.find((s) => s.id === id || s.intake === id) ?? null;

/** The route of a service's own chat, or null (none, or later). */
export const chatRouteOf = (id: string): string | null =>
  serviceChat(id)?.route ?? null;
