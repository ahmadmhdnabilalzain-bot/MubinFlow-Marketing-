// The UGC chat (LEDGER 4gb): client and creator agree the date inside
// the app, where the agency keeps every message. Phone numbers, emails
// and links typed there are hidden, so the talk stays in the app.
// Pure: a message in, the stored message and what was hidden out.

const HIDDEN = "[hidden: contact stays in the app]";
const AT = "(?:@|\\(at\\)|\\[at\\])";
const DOT = "(?:\\.|\\(dot\\)|\\[dot\\])";
const EMAIL = new RegExp(`[\\w.+-]+\\s*${AT}\\s*[\\w-]+`
  + `(?:\\s*${DOT}\\s*[\\w-]+)+`, "gi");
const LINK = new RegExp("\\b(?:https?://|www\\.|wa\\.me/|t\\.me/)\\S+"
  + "|\\b[\\w-]+\\.(?:com|ae|net|org|me|io)\\b\\S*", "gi");
// Seven or more digits, with spaces, dashes, dots or brackets between,
// in Western, Arabic-Indic or Persian digits.
const D = "[0-9٠-٩۰-۹]";
const PHONE = new RegExp(`(?:\\+|00|٠٠)?${D}(?:${D}|[\\s().-]){5,}${D}`,
  "g");
const DIGITS = new RegExp(D, "g");
// The date the two agree on is not a number to hide.
const DAY = `(?:${D}{1,2})`;
const YEAR = "(?:20|٢٠|۲۰)" + D + "{2}";
const DATE = new RegExp(`(?<!${D})(?:${YEAR}([-.])${DAY}\\1${DAY}|`
  + `${DAY}([-.])${DAY}\\2${YEAR})(?!${D})`, "g");

export type MarketingUgcChatKind = "email" | "link" | "phone";
export type MarketingUgcMessage = { text: string;
  hidden: MarketingUgcChatKind[] };

/** The message as stored and shown: contact details replaced. */
export function marketingUgcChatMessage(raw: string):
  MarketingUgcMessage {
  const hidden: MarketingUgcChatKind[] = [];
  let text = raw.replace(EMAIL, () => { hidden.push("email"); return HIDDEN; });
  text = text.replace(LINK, () => { hidden.push("link"); return HIDDEN; });
  text = text.replace(PHONE, (m) => {
    if ((m.replace(DATE, "").match(DIGITS) ?? []).length < 7) return m;
    hidden.push("phone");
    return HIDDEN;
  });
  return { text, hidden };
}
