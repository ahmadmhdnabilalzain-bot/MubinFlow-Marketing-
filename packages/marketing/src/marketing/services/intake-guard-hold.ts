// Intake safeguard, part two: hold secrets out of a note or an upload's
// text. The words around a secret stay; the secret is replaced by a
// mark that names its kind. Nothing is stored here, and the secret
// itself is never put in the answer: only kinds and counts.
import {
  marketingFindSecrets, type MarketingSecretKind,
} from "./intake-guard-secrets";

/** What stands where a secret was, by kind. */
export const MARKETING_INTAKE_SECRET_MARK: Record<MarketingSecretKind,
  string> = {
  password: "[password removed]", key: "[key removed]",
  "private-key": "[private key removed]",
  "bank-number": "[bank number removed]",
  "card-number": "[card number removed]",
  "security-code": "[security code removed]",
};

/** The text made safe, and what was held out of it. `refuse` is true
 * when nothing readable is left, so the text is not worth storing. */
export type MarketingIntakeGuarded = {
  text: string; held: number;
  kinds: Partial<Record<MarketingSecretKind, number>>;
  refuse: boolean;
};

/** Takes every secret out of the text and counts them by kind. */
export function marketingIntakeGuard(raw: string): MarketingIntakeGuarded {
  const spans = marketingFindSecrets(raw);
  const kinds: Partial<Record<MarketingSecretKind, number>> = {};
  let text = raw;
  for (const s of [...spans].reverse()) {
    text = text.slice(0, s.start) + MARKETING_INTAKE_SECRET_MARK[s.kind]
      + text.slice(s.end);
    kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
  }
  const words = Object.values(MARKETING_INTAKE_SECRET_MARK)
    .reduce((t, m) => t.split(m).join(""), text);
  return { text, held: spans.length, kinds,
    refuse: spans.length > 0 && !/[\p{L}\p{N}]/u.test(words) };
}

/** Whether the text holds no secret: for a schema `refine`, as the
 * notes box does for card numbers. */
export const marketingIntakeHoldsNoSecret = (v: string): boolean =>
  marketingFindSecrets(v).length === 0;

/** The words a refusal says when a secret is in a note. */
export const MARKETING_SECRET_ISSUE = "the note holds what looks like a "
  + "password, key or bank number: take it out and share it another way";
