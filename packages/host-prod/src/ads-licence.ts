// Some sectors must show a licence or permit number on an ad. The number
// the client typed in the chat is put on every ad, and an ad without it
// is refused: we only show what the client gave.
import { marketingChatKey } from "@payroll/contract";
import type { ProdHost } from "./build";

/** Arabic-Indic and Persian digits as plain ones. */
const plain = (t: string) => t.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (c) => String(c.charCodeAt(0)
    - (c.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660)));

/** The numbers in an answer: a run with three digits or more, a bare
 * year apart. */
export const licenceNumbers = (answer: string): string[] =>
  (plain(answer).match(/[A-Za-z0-9]+(?:[-/][A-Za-z0-9]+)*/g) ?? [])
    .filter((x) => x.replace(/\D/g, "").length >= 3
      && !/^20\d\d$/.test(x));

/** The numbers this client's ads must carry. */
export async function adsLicence(h: ProdHost, client: string) {
  const chat = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, "paid-social"));
  if (!chat.ok) return [];
  const floor = (chat.record as { floor?: Record<string,
    { value?: string }> }).floor;
  return licenceNumbers(floor?.licence?.value ?? "");
}

/** Why an ad may not go out for want of the number, or null. */
export function licenceWhy(text: { en: string; ar: string },
  numbers: readonly string[]): string | null {
  const said = [text.en, text.ar].filter(Boolean).map(plain);
  const gone = numbers.find((n) => said.some((t) => !t.includes(n)));
  return gone === undefined ? null
    : `it does not show the licence number ${gone}`;
}
