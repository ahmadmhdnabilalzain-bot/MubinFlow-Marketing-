// No card data is stored (the brief's rule). The checkout form never
// asks for a card; if a buyer types one into any field anyway, the form
// is refused whole and nothing of it is kept.

const CARD_KEY =
  /card|(^|[^a-z])(pan|cvv|cvc|cvn|expiry|exp-?date)([^a-z]|$)/i;

function luhn(digits: string): boolean {
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

/** True when a value holds a run of 13 to 19 digits that passes Luhn. */
export function looksLikeCardNumber(value: string): boolean {
  const runs = value.match(/\d(?:[ -]?\d){12,18}/g) ?? [];
  return runs.some((r) => luhn(r.replace(/[ -]/g, "")));
}

/** Names the first field that carries or asks for card data. */
export function findCardData(
  form: Record<string, unknown>,
): string | null {
  for (const [key, v] of Object.entries(form)) {
    if (CARD_KEY.test(key)) return key;
    if (typeof v === "string" && looksLikeCardNumber(arabicDigits(v))) {
      return key;
    }
  }
  return null;
}

/** Arabic-Indic digits (٠-٩) are read as 0-9 before the check. */
export function arabicDigits(s: string): string {
  return s.replace(/[\u0660-\u0669]/g, (c) =>
    String(c.charCodeAt(0) - 0x0660));
}
