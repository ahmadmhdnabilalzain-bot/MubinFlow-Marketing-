// A contact the client did not call public never goes out (LEDGER
// 5dq): the public ones are what they answered on the `public...`
// lines; any other phone or e-mail in an output is refused, naming its
// kind and never its value.

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g;
const PHONE = /(\+|\b00)?\d[\d ().-]{6,}\d/g;
// picture and style names such as logo@2x.png are no address
const FILE = /\.(png|jpe?g|webp|svg|avif|gif|css|js)$/i;
// drawing data is digits that are no phone
const DRAWN = /\s(d|points|viewBox)="[^"]*"/g;

const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 0xf));

/** A UAE phone as 971..., or null when the run is no phone. */
function phone(run: string): string | null {
  if (/^\d+\.\d+$/.test(run.trim())) return null;
  const d = run.replace(/\D/g, "").replace(/^00/, "");
  const n = /^0\d{8,9}$/.test(d) ? `971${d.slice(1)}` : d;
  return /^971\d{7,9}$/.test(n) ? n : null;
}

/** Every phone and e-mail of a text, one spelling each. */
export function marketingContactsIn(text: string):
{ kind: "phone number" | "e-mail address"; way: string }[] {
  const t = latin(text.replace(DRAWN, " "));
  const mails = (t.match(EMAIL) ?? []).filter((e) => !FILE.test(e));
  const phones = (t.replace(EMAIL, " ").match(PHONE) ?? []).map(phone)
    .filter((n): n is string => n !== null);
  return [...mails.map((e) => ({ kind: "e-mail address" as const,
    way: e.toLowerCase() })),
  ...phones.map((way) => ({ kind: "phone number" as const, way }))];
}

/** The answers the client called public, of the chats they confirmed;
 * null when they confirmed none, so there is nothing to check by. */
export function marketingPublicAnswers(chats: { status: string;
  floor: Record<string, { value: string }> }[]): string[] | null {
  const done = chats.filter((c) => c.status !== "open");
  return done.length === 0 ? null : done.flatMap((c) =>
    Object.entries(c.floor).filter(([f]) => f.startsWith("public"))
      .map(([, v]) => v.value));
}

/** Why these words may not go out; null when they may. */
export function marketingContactRefusal(texts: string[],
  allowed: string[] | null): string | null {
  if (allowed === null) return null;
  const ok = new Set(marketingContactsIn(allowed.join("\n"))
    .map((c) => c.way));
  const bad = texts.flatMap(marketingContactsIn)
    .find((c) => !ok.has(c.way));
  return bad ? `not published: it holds a ${bad.kind} the client did `
    + "not call public" : null;
}
