// The zip hold (LEDGER 4qh): a finished site leaves only while its build
// folder is still the one the approval was given for.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";

type BuildMatch = { releaseProblems(order: unknown, file: string,
  o: { copy: string }): string[] };

const buildMatch = async (): Promise<BuildMatch> => import(pathToFileURL(
  path.resolve(import.meta.dirname, "../../../tools/lib/build-match.mjs"))
  .href);

export type Release = { client: string; job: string; file: string;
  builds: string };

/** True when the zip is held. Our team is told once for each reason. */
export async function releaseHeld(h: Pick<ProdHost, "db" | "ports"
  | "time">, r: Release): Promise<boolean> {
  const g = await buildMatch();
  const bad = g.releaseProblems(JSON.parse(fs.readFileSync(r.file, "utf8")),
    r.file, { copy: path.join(r.builds, r.job.toLowerCase()) });
  if (bad.length === 0) return false;
  console.warn(`zip held for ${r.client} ${r.job}: ${bad.join("; ")}`);
  const first = await h.db.query("insert into host_kv values "
    + "('runner-held', $1, '1', $2) on conflict (area, key) do nothing "
    + "returning key", [`zip:${r.client}:${r.job}:${bad.join(";")}`,
    h.time.iso()]);
  if (first.rows.length > 0) {
    await h.ports.notify.put(r.client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["release-held", r.job.toLowerCase()] });
  }
  return true;
}
