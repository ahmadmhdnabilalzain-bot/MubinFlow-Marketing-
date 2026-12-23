// A payment card number typed into a form is never stored or sent: the
// send is refused before any door and the visitor is told. A card is 13
// to 19 digits (spaces or dashes between) that starts 2 to 6 and passes
// the check digit; UAE phone numbers start 0, + or 9 and never match.
const RUN = /(?<![\d+])[2-6](?:[ \-.]?\d){12,18}(?!\d)/g;

/** Arabic-Indic and Persian digits as Latin ones. */
const latin = (s: string): string => s.replace(/[\u0660-\u0669]/g,
  (c) => String(c.charCodeAt(0) - 0x660))
  .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x6F0));

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    const d = Number(digits[digits.length - 1 - i]);
    sum += i % 2 === 0 ? d : d < 5 ? d * 2 : d * 2 - 9;
  }
  return sum % 10 === 0;
}

export function hasCard(text: string): boolean {
  return [...latin(text).matchAll(RUN)].some((m) =>
    luhn(m[0].replace(/\D/g, "")));
}
