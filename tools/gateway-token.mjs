// Makes the file gateway's bearer token and signing key and sets them
// as secrets on the Worker `mf-files`. The Worker keeps the SHA-256 of
// the token (TOKEN_SHA256), not the token. The token is kept only in
// ~/.config/mubinflow/gateway-token (mode 600); neither it nor the
// signing key is ever printed or logged. `rotate` makes new ones.
//   node tools/gateway-token.mjs [create|rotate] [--local]
// The Cloudflare API is reached with CLOUDFLARE_API_TOKEN and
// CLOUDFLARE_ACCOUNT_ID. `--local` is for a session whose only way to
// Cloudflare is a tool: it keeps the token and prints just the token's
// SHA-256 (not secret) for the tool to set; the tool makes the
// signing key itself, inside Cloudflare's own call.
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const TOKEN_FILE = path.join(os.homedir(),
  ".config/mubinflow/gateway-token");
const secret = () => randomBytes(32).toString("hex");

export const shaOf = (t) => createHash("sha256").update(t)
  .digest("hex");

export function makeSecrets() {
  const token = secret();
  return { token, TOKEN_SHA256: shaOf(token), SIGNING_KEY: secret() };
}

export function keepToken(token, file = TOKEN_FILE) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, token + "\n", { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

export async function setSecrets(secrets, o) {
  const f = o.fetch ?? fetch;
  for (const [name, text] of Object.entries(secrets)) {
    const r = await f(`https://api.cloudflare.com/client/v4/accounts/${
      o.account}/workers/scripts/${o.script}/secrets`, { method: "PUT",
      headers: { authorization: `Bearer ${o.apiToken}`,
        "content-type": "application/json" },
      body: JSON.stringify({ name, text, type: "secret_text" }) });
    if (!r.ok) throw new Error(`setting ${name} failed: ${r.status}`);
  }
}

export async function run(argv, env, o = {}) {
  const mode = argv.find((a) => a === "create" || a === "rotate")
    ?? "create";
  const file = o.file ?? TOKEN_FILE;
  if (mode === "create" && fs.existsSync(file))
    throw new Error("a token exists; use rotate");
  const s = makeSecrets();
  const { token, ...set } = s;
  if (argv.includes("--local")) delete set.SIGNING_KEY;
  else await setSecrets(set, { account: env.CLOUDFLARE_ACCOUNT_ID,
    apiToken: env.CLOUDFLARE_API_TOKEN, script: "mf-files",
    fetch: o.fetch });
  keepToken(token, file);
  return { mode, sha: argv.includes("--local") ? s.TOKEN_SHA256 : null };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2), process.env).then((r) =>
    console.log(`gateway secrets ${r.mode}d; token kept in ${TOKEN_FILE}`
      + (r.sha ? `\nTOKEN_SHA256=${r.sha}` : "")),
  (e) => { console.error(e.message); process.exit(1); });
}
