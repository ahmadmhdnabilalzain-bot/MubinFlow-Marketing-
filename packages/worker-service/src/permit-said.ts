// The client's permit or licence number, as they type it in their own
// chat: checked for form and filed on their record. Each machine reads
// it from there on its next pass and the waiting words go on.
import type { ServiceRecords } from "./records";

export type ClientPermit = { number: string; at: string; by: string };
export const PERMITS = "client-permit";
/** The numbers we asked for and have not had. */
export const ASKS = "permit-ask";

/** A permit number's form only: it is the client's own, never made. */
export function numberOf(said: string): string | null {
  const n = said.trim().replace(/[٠-٩]/g,
    (d) => String(d.charCodeAt(0) - 0x660));
  return /^[A-Za-z0-9][A-Za-z0-9/\-. ]{2,29}$/.test(n)
    && (n.match(/\d/g)?.length ?? 0) >= 3 ? n : null;
}

const NAMED = /permit|licen[cs]e|تصريح|ترخيص|رخصة/i;
const TOKEN =
  /(?:(?:[A-Za-z]{1,8}[-/])+|[A-Z]{2,6} )?[0-9٠-٩][0-9٠-٩/\-]{2,}/;
/** A line that is a number and nothing else: no words, no price and no
 * spaced-out telephone number. */
const ALONE = new RegExp("^(?!(?:AED|DHS?) )(?:[A-Z]{2,6} )?"
  + "(?:[A-Za-z0-9]{1,8}[-/.])*[A-Za-z]{0,3}\\d[\\d\\-/.]*$");

/** The number in a chat line: the line itself, or the number in a line
 * that names a permit or licence. */
function found(text: string): string | null {
  const whole = numberOf(text);
  if (whole && ALONE.test(whole)) return whole;
  if (!NAMED.test(text)) return null;
  return numberOf(TOKEN.exec(text)?.[0] ?? "");
}

export const askNumber = (r: ServiceRecords, client: string,
  need: string, at: string) => r.put(ASKS, `${client}/${need}`,
  { need, at });

async function open(r: ServiceRecords, client: string) {
  const asks = await r.list<{ need: string; at: string }>(ASKS,
    `${client}/`);
  const out: { need: string; at: string }[] = [];
  for (const { value } of asks) {
    if (!await r.get(PERMITS, `${client}/${value.need}`)) out.push(value);
  }
  return out.sort((a, b) => a.at.localeCompare(b.at));
}

/** "filed": the line held the number asked for. "not-a-number": it
 * tried to and its form is wrong. null: it is ordinary talk, or nothing
 * was asked; the chat takes it as usual. */
export async function permitSaid(r: ServiceRecords, client: string,
  text: string, at: string): Promise<"filed" | "not-a-number" | null> {
  const asked = (await open(r, client))[0];
  if (!asked) return null;
  const n = found(text);
  if (!n) {
    return text.trim().length <= 40 && /[0-9٠-٩]/.test(text)
      ? "not-a-number" : null;
  }
  await r.put(PERMITS, `${client}/${asked.need}`,
    { number: n, at, by: client });
  return "filed";
}
