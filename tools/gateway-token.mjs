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
// signing key itself, inside Cloudflare's own call. A token is written
// beside the kept one until both secrets are set, so a run that stopped
// half-way is finished by the next; `create` also sets again a secret the
// Worker has lost.
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from 'node:url';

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

const read = (f) => fs.readFileSync(f, "utf8").trim();
const SECRETS = ["TOKEN_SHA256", "SIGNING_KEY"];

/** The names of the secrets the Worker holds (never their values). */
async function heldNames(o) {
  const r = await (o.fetch ?? fetch)(`https://api.cloudflare.com/client/v4/`
    + `accounts/${o.account}/workers/scripts/${o.script}/secrets`,
  { headers: { authorization: `Bearer ${o.apiToken}` } });
  if (!r.ok) throw new Error(`reading the secrets failed: ${r.status}`);
  return (await r.json()).result.map((x) => x.name);
}

/** Sets the secrets for `token`, then keeps it as the one in use. */
async function finish(token, file, to, names = SECRETS) {
  const all = { TOKEN_SHA256: shaOf(token), SIGNING_KEY: secret() };
  await setSecrets(Object.fromEntries(names.map((n) => [n, all[n]])), to);
  keepToken(token, file);
  fs.rmSync(`${file}.pending`, { force: true });
}

/** A kept token whose secrets are not all on the Worker is mended. */
async function mend(file, to) {
  const has = await heldNames(to);
  const lost = SECRETS.filter((n) => !has.includes(n));
  if (!lost.length) throw new Error("a token exists; use rotate");
  await finish(read(file), file, to, lost);
  return { mode: "repaired", sha: null };
}

export async function run(argv, env, o = {}) {
  const mode = argv.find((a) => a === "create" || a === "rotate")
    ?? "create";
  const file = o.file ?? TOKEN_FILE;
  const local = argv.includes("--local");
  const to = { account: env.CLOUDFLARE_ACCOUNT_ID,
    apiToken: env.CLOUDFLARE_API_TOKEN, script: "mf-files", fetch: o.fetch };
  if (!local && fs.existsSync(`${file}.pending`)) {
    await finish(read(`${file}.pending`), file, to);
    return { mode: "repaired", sha: null };
  }
  if (mode === "create" && fs.existsSync(file)) {
    if (local) throw new Error("a token exists; use rotate");
    return mend(file, to);
  }
  const { token, TOKEN_SHA256 } = makeSecrets();
  if (local) {
    keepToken(token, file);
    return { mode, sha: TOKEN_SHA256 };
  }
  keepToken(token, `${file}.pending`);
  await finish(token, file, to);
  return { mode, sha: null };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  run(process.argv.slice(2), process.env).then((r) =>
    console.log(`gateway secrets ${r.mode.replace(/e?d?$/, "ed")}; `
      + `token kept in ${TOKEN_FILE}`
      + (r.sha ? `\nTOKEN_SHA256=${r.sha}` : "")),
  (e) => { console.error(e.message); process.exit(1); });
}
