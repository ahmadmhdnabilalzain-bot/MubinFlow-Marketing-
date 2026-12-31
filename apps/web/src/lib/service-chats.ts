// The services of the module and where each one's own chat is: read
// from org/service-chats.json, the one map the change guard (LEDGER
// 4rk), the chat page and the support page all use.
import { marketingClientLine } from "@payroll/contract";
import map from "../../../../org/service-chats.json";

/** `launch`: one of the five that launch together (5di), each with its
 * own chat, `route`. `open`: a client can order it now (sign-up).
 * `intake`: the intake question set its chat uses. */
export type ServiceChat = { id: string; name: { en: string; ar: string };
  route: string | null; launch: boolean; open: boolean;
  intake: string | null };

/** The names come from the file in English and from the gated store in
 * Arabic (the English while the group has no passing record). */
export const SERVICE_CHATS: readonly ServiceChat[] = map.services.map(
  (s) => ({ ...s, name: { en: s.name.en,
    ar: marketingClientLine(`service-chats.name.${s.id}`).ar } }));

/** One service's entry, or null when the module has no such service. */
export const serviceChat = (id: string): ServiceChat | null =>
  SERVICE_CHATS.find((s) => s.id === id || s.intake === id) ?? null;

/** An order line's words: an Arabic reader reads the service's name,
 * the stored description being English. */
export const lineWords = (service: string | undefined,
  description: string, locale: string): string => locale === "ar"
  ? serviceChat(service ?? "")?.name.ar ?? description : description;

/** The route of a service's own chat, or null (none, or later). */
export const chatRouteOf = (id: string): string | null =>
  serviceChat(id)?.route ?? null;
