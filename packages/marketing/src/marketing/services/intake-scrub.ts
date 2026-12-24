// A password, key or bank number typed into the chat is never kept: it
// is cut out before anything is recorded or filed, and the client is
// told. No password is ever asked for or accepted.
import {
  marketingFindSecrets, type MarketingSecretSpan,
} from "./intake-guard-secrets";

export const MARKETING_SECRET_MARK = "[not kept: a password or secret]";
export const MARKETING_SECRET_SAID = "We did not keep the password or "
  + "secret you typed. Please never send one: we do not need it.";

function cut(text: string, spans: MarketingSecretSpan[]): string {
  let out = text;
  for (const s of [...spans].reverse()) {
    out = out.slice(0, s.start) + MARKETING_SECRET_MARK + out.slice(s.end);
  }
  return out;
}

/** The words with every secret cut out, and whether any was. */
export function marketingScrubbed(words: string) {
  const spans = marketingFindSecrets(words);
  return { words: cut(words, spans), seen: spans.length > 0 };
}

/** The last client turn blanked, for a secret the agent saw that no
 * pattern did. */
export function marketingLastBlanked<T extends { from: string;
  text: string }>(turns: T[]): T[] {
  let at = turns.length;
  while (at > 0 && turns[at - 1]!.from === "client") at -= 1;
  return turns.map((t, i) => i < at ? t
    : { ...t, text: MARKETING_SECRET_MARK });
}
