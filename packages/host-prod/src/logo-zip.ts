// Where a delivered logo kit is kept so the client can download it
// (LEDGER 4qt): the web download reads one file for each zip, named by
// its sha256, under MARKETING_ZIPS_DIR (or `zips` in the run folder),
// and the reference `zips/<client>/<sha256>.zip`. The same layout as
// apps/web/src/server/zip-store.ts, which a host package may not import.
import { createHash } from "node:crypto";
import {
  existsSync, mkdirSync, renameSync, writeFileSync,
} from "node:fs";
import path from "node:path";

const CLIENT = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;

const root = () => process.env["MARKETING_ZIPS_DIR"]
  ?? path.join(process.env["MARKETING_RUN_FOLDER"] ?? process.cwd(),
    "zips");

/** Keeps the zip for the client once and answers its reference. */
export function keepLogoZip(client: string, bytes: Uint8Array): string {
  if (!CLIENT.test(client)) throw new Error("not a client id");
  const h = createHash("sha256").update(bytes).digest("hex");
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
