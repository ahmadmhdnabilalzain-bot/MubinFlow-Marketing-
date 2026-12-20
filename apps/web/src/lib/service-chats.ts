// The services of the module and where each one's own chat is: read
// from org/service-chats.json, the one map the change guard (LEDGER
// 4rk), the chat page and the support page all use.
import map from "../../../../org/service-chats.json";

export type ServiceChat = { id: string; name: { en: string; ar: string };
  route: string; open: boolean };

export const SERVICE_CHATS: readonly ServiceChat[] = map.services;

/** One service's entry, or null when the module has no such service. */
export const serviceChat = (id: string): ServiceChat | null =>
  SERVICE_CHATS.find((s) => s.id === id) ?? null;

/** The route of a service's own chat, or null. */
export const chatRouteOf = (id: string): string | null =>
  serviceChat(id)?.route ?? null;
