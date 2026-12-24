// Is the door's rules prefix warm in the API's cache? A call writes it
// (priced once, cold) and a call within the cache's life reads it at a
// tenth of the price (LEDGER 4sk, 4tz: the prefix is the same for every
// role of a service). The API's cache is per model, so what one model
// wrote is cold to another. The last use of each is kept in a small
// file so separate commands of one run see it.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** The cache lives one hour from its last use (`CACHE_TTL`). */
export const WARM_MS = 60 * 60 * 1000;
const file = () => process.env.MF_WARM_FILE
  ?? path.join(os.tmpdir(), "mf-prefix-warm.json");
const key = (prefix, model) => crypto.createHash("sha256")
  .update(`${model}\n${prefix}`).digest("hex").slice(0, 16);

function load() {
  try { return JSON.parse(fs.readFileSync(file(), "utf8")); } catch {
    return {};
  }
}

export const isWarm = (prefix, now = Date.now(), model = "") =>
  now - (load()[key(prefix, model)] ?? 0) < WARM_MS;

/** Notes that a call of `model` just used (so refreshed) this prefix. */
export function markWarm(prefix, now = Date.now(), model = "") {
  const all = load();
  for (const [k, t] of Object.entries(all)) {
    if (now - t > WARM_MS) delete all[k];
  }
  all[key(prefix, model)] = now;
  try { fs.writeFileSync(file(), JSON.stringify(all)); } catch { /* none */ }
}
