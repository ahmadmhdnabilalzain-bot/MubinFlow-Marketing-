// The one fingerprint of what a client approves and a launch puts up.
// Plain JavaScript: the flow tools record approvals with it and the
// launch checks them with it, with no compile step between.
import { createHash } from "node:crypto";

const sha = (v) => createHash("sha256").update(v).digest("hex");

/** Every file's path and content, and the form's server settings (the
 * text of `<build>.server.json`; null: no form). */
export function fingerprintOf(files, config) {
  // The Worker's bundled code is left out: our own releases change it,
  // never the client's choice.
  return sha(JSON.stringify([files.map((f) => [f.path, sha(f.bytes)])
    .sort(([a], [b]) => a < b ? -1 : 1), config]));
}
