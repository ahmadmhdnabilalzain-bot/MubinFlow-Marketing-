// The shapes that ids and keys must have, and the free-text check.
// What counts as a card number is the contract's rule,
// `marketingLooksLikeCardNumber`; ids and keys are checked by shape
// instead, so a card number is never a valid one.
import { marketingLooksLikeCardNumber } from "@payroll/contract";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const KEYED = /^[a-z][a-z0-9]*(?:[-_.:][a-z0-9]+)*$/;
const REF = /^[A-Za-z][A-Za-z0-9_-]{3,79}$/;

/** Whether a value is an idempotency key: a lower-case UUID, or 8 to 120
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
