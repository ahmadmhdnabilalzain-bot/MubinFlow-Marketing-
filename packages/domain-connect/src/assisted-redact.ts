// The client's login must never reach a model prompt, a log line, an
// error message or a screenshot (LEDGER 4np). Every string the
// assisted runner writes anywhere goes through `marketingRedact`
// first, with the login's own values; a value is also hidden in its
// base64 and URL-encoded forms.
export type LoginSecrets = readonly string[];

/** The forms a secret may take when it is written down by accident. */
function forms(secret: string): string[] {
  return [secret, encodeURIComponent(secret),
    Buffer.from(secret).toString("base64"),
    Buffer.from(secret).toString("base64url")]
    .filter((f) => f.length > 0);
}

/** The text with every secret, and its encoded forms, taken out. */
export function marketingRedact(text: string, secrets: LoginSecrets):
string {
  let out = text;
  for (const s of secrets) {
    for (const f of forms(s)) out = out.split(f).join("[login]");
  }
  return out;
}

/** An error's message, redacted: the only way the runner words one. */
export function marketingRedactError(e: unknown, secrets: LoginSecrets):
string {
  const m = e instanceof Error ? e.message : String(e);
  return marketingRedact(m, secrets);
}

/** True when the text still holds a secret in any form. */
export function marketingLeaks(text: string, secrets: LoginSecrets):
boolean {
  return secrets.some((s) => forms(s).some((f) => text.includes(f)));
}
