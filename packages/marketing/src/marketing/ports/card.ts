// One rule for what could be a card number, and the shapes that ids
// and keys must have. Free text is refused as a card number only when
// it holds a run of 13 to 19 digits (spaces or dashes between them)
// that passes the Luhn check. Ids and keys are checked by shape, so
// a card number is never a valid one.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEYED = /^[a-z][a-z0-9]*(?:[-_.:][a-z0-9]+)*$/;
const REF = /^[A-Za-z][A-Za-z0-9_-]{3,79}$/;

function luhn(digits: string): boolean {
  let sum = 0, double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Whether a text holds a whole run of 13 to 19 digits, with spaces
 * or dashes allowed between them, that passes the Luhn check. */
export function marketingLooksLikeCardNumber(text: string): boolean {
  for (const m of text.match(/\d(?:[ -]?\d)*/g) ?? []) {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19 && luhn(digits)) {
      return true;
    }
  }
  return false;
}

/** Whether a value is an idempotency key: a UUID, or 8 to 120
 * lower-case words joined by dashes that start with a letter. */
export function marketingIsKey(v: unknown): v is string {
  return typeof v === "string" && (UUID.test(v)
    || (v.length >= 8 && v.length <= 120 && KEYED.test(v)));
}

/** Whether a value is a provider reference or id: letters, digits,
 * dashes and underscores, starting with a letter, or a UUID. */
export function marketingIsRef(v: unknown): v is string {
  return typeof v === "string" && (UUID.test(v) || REF.test(v));
}

/** Whether a value is free text that holds no card number. */
export function marketingIsPlainText(v: unknown): v is string {
  return typeof v === "string" && !marketingLooksLikeCardNumber(v);
}
