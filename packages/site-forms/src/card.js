// A payment card number typed into a form is never stored or sent. A
// card is 13 to 19 digits (spaces, dots or dashes between) that starts
// 2 to 6 and passes the check digit; UAE phone numbers start 0, + or 9
// and never match. The one source for the server and the browser: it is
// plain script, it stands alone (a page may be given its text as it is)
// and it uses no lookbehind, which older iPhones cannot read.

/** True when the text holds a card number. */
export function hasCard(text) {
  // Arabic-Indic and Persian digits as Latin ones
  const latin = String(text).replace(/[\u0660-\u0669\u06F0-\u06F9]/g,
    (c) => c.charCodeAt(0) % 16);
  const run = /(^|[^\d+])([2-6](?:[ .-]?\d){12,18})(?!\d)/g;
  let found;
  while ((found = run.exec(latin))) {
    const digits = found[2].replace(/\D/g, "");
    let sum = 0;
    for (let i = 0; i < digits.length; i += 1) {
      const d = Number(digits[digits.length - 1 - i]);
      sum += i % 2 === 0 ? d : d < 5 ? d * 2 : d * 2 - 9;
    }
    if (sum % 10 === 0) return true;
  }
  return false;
}
