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
// Seven or more digits, with spaces, dashes, dots or brackets between.
const PHONE = /(?:\+|00)?\d[\d\s().-]{5,}\d/g;
const DIGITS = /\d/g;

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
    if ((m.match(DIGITS) ?? []).length < 7) return m;
    hidden.push("phone");
    return HIDDEN;
  });
  return { text, hidden };
}
