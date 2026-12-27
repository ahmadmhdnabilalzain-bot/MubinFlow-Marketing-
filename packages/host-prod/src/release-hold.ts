// The zip hold (LEDGER 4qh): a finished site leaves only while its build
// folder is still the one the approval was given for.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProdHost } from "./build";
import { heldRow, rowOver } from "./held-row";

type BuildMatch = { releaseProblems(order: unknown, file: string,
  o: { copy: string }): string[] };

const buildMatch = async (): Promise<BuildMatch> => import(pathToFileURL(
  path.resolve(import.meta.dirname, "../../../tools/lib/build-match.mjs"))
  .href);

export type Release = { client: string; job: string; file: string;
  builds: string };

type Teller = Pick<ProdHost, "db" | "ports" | "time">;

/** Our team is told once for each reason a zip does not go out. */
export async function tellHeld(h: Teller, client: string, job: string,
  why: string): Promise<void> {
  console.warn(`zip held for ${client} ${job}: ${why}`);
  const first = await h.db.query("insert into host_kv values "
    + "('runner-held', $1, '1', $2) on conflict (area, key) do nothing "
    + "returning key", [`zip:${client}:${job}:${why}`, h.time.iso()]);
  if (first.rows.length > 0) {
    await h.ports.notify.put(client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["release-held", job.toLowerCase()] });
  }
}

/** True when the zip is held. Our team is told once for each reason. */
export async function releaseHeld(h: Teller, r: Release): Promise<boolean> {
  const g = await buildMatch();
  const bad = g.releaseProblems(JSON.parse(fs.readFileSync(r.file, "utf8")),
    r.file, { copy: path.join(r.builds, r.job.toLowerCase()) });
  const subject = `zip-held ${r.job}`;
  if (bad.length === 0) {
    await rowOver(h, r.client, subject, "the zip may go");
    return false;
  }
  await heldRow(h, r.client, subject, "your website",
    `The zip of ${r.job} is held.`, bad.join("; "), r.job);
  await tellHeld(h, r.client, r.job, bad.join("; "));
  return true;
}
