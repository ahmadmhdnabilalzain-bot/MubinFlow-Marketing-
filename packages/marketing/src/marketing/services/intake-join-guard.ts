// The intake guards, joined: every text that would be kept is looked
// at first. A secret is refused and never stored; the refusal names
// the kinds found, never the secrets. Card numbers keep their own
// rule further in, so they are left to it here.
import { marketingRefuse } from "../ports";
import { marketingIntakeGuard } from "./intake-guard-hold";
import { marketingFindSecrets } from "./intake-guard-secrets";
import type {
  MarketingIntakeReader, MarketingReadFieldFound,
} from "./intake-types";

/** The kinds of secret in a text, card numbers left out. */
function kindsIn(text: string): string[] {
  const kinds = marketingFindSecrets(text).map((s) => s.kind)
    .filter((k) => k !== "card-number");
  return [...new Set(kinds)];
}

/** Every string inside a value, to a sensible depth. */
function strings(v: unknown, depth = 0, out: string[] = []): string[] {
  if (typeof v === "string") out.push(v);
  else if (depth < 6 && Array.isArray(v)) {
    for (const x of v) strings(x, depth + 1, out);
  } else if (depth < 6 && v !== null && typeof v === "object") {
    for (const x of Object.values(v)) strings(x, depth + 1, out);
  }
  return out;
}

/** The refusal for kinds found, or null when the input is clean. */
export function marketingJoinSecretRefusal(input: unknown) {
  const kinds = [...new Set(strings(input).flatMap(kindsIn))];
  if (kinds.length === 0) return null;
  return marketingRefuse("bad-input" as const,
    `nothing was kept: the text holds what looks like a ${
      kinds.join(", ")}; take it out and share it another way`);
}

/** The reader, wrapped: a paper whose text or fields hold a secret is
 * answered as unreadable, so nothing of it is kept. */
export function marketingJoinReader(
  reader: MarketingIntakeReader,
): MarketingIntakeReader {
  return async (i) => {
    const r = await reader(i);
    if (!r.ok) return r;
    const fields: MarketingReadFieldFound[] = r.fields ?? [];
    const texts = [r.text, ...fields.map((f) => f.value)];
    const found = texts.some((t) => marketingIntakeGuard(t).held > 0
      && kindsIn(t).length > 0);
    return found ? { ok: false, reason: "unreadable" } : r;
  };
}
