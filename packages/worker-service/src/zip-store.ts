// Where a delivered zip is kept (LEDGER 4qt): a folder on the host's
// own disk, one file for each zip, named by its sha256, so a zip is
// kept once however often it is delivered and a read can prove it is
// the bytes the delivery record names. Not a temp folder: the folder
// is MARKETING_ZIPS_DIR, or `zips` in the run folder. The reference
// the delivery record keeps is `zips/<client>/<sha256>.zip`.
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, readFileSync, renameSync, writeFileSync,
} from "node:fs";
import path from "node:path";

const CLIENT = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
const REF = /^zips\/([A-Za-z0-9][A-Za-z0-9_.-]{0,79})\/([0-9a-f]{64})\.zip$/;

const root = () => process.env["MARKETING_ZIPS_DIR"]
  ?? path.join(process.env["MARKETING_RUN_FOLDER"] ?? process.cwd(),
    "zips");
const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");

/** Keeps the zip for the client and answers its reference. Kept
 * once: the same bytes again find the same file. */
export function keepZip(client: string, bytes: Uint8Array): string {
  if (!CLIENT.test(client)) throw new Error("not a client id");
  const h = sha(bytes);
  const dir = path.join(root(), client);
  const file = path.join(dir, `${h}.zip`);
  if (!existsSync(file)) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, bytes, { mode: 0o600 });
    renameSync(tmp, file);
  }
  return `zips/${client}/${h}.zip`;
}

/** The kept bytes of a reference, for the client it names only, and
 * only when they still hash to the name. Otherwise null. */
export function readZip(client: string, ref: string): Uint8Array | null {
  const m = REF.exec(ref);
  if (!m || m[1] !== client) return null;
  try {
    const bytes = readFileSync(path.join(root(), client, `${m[2]}.zip`));
    return sha(bytes) === m[2] ? new Uint8Array(bytes) : null;
  } catch { return null; }
}
