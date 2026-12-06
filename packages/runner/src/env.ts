// The environment the model client starts with: a short allowlist,
// never the caller's whole environment. Account, session and
// project settings that a host puts in its own environment (such as
// a signed-in user's email) must not reach the agent.
const ALLOWED = [
  "PATH", "HOME", "LANG", "LC_ALL", "TMPDIR", "TZ", "USER", "SHELL",
  "HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY", "https_proxy", "http_proxy",
  "no_proxy", "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE", "CURL_CA_BUNDLE",
  "REQUESTS_CA_BUNDLE", "ANTHROPIC_BASE_URL", "ANTHROPIC_API_KEY",
  "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN",
];

/** The environment for the client: the allowlist, then `extra`. */
export function cleanEnv(from: NodeJS.ProcessEnv = process.env,
  extra: Record<string, string> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of ALLOWED) {
    const v = from[k];
    if (typeof v === "string") out[k] = v;
  }
  return { ...out, ...extra };
}
