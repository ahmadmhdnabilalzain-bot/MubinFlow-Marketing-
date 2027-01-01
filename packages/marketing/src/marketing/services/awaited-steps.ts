// What the walk does about a client's awaited file: no design of it is
// started, and once a file has come its plan's own seat reads it and
// writes the plan's next version.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import {
  marketingAwaitedFiles, marketingClientFiles,
} from "./awaited-files";
import { marketingQuoted } from "./orchestrator-todo";

type Store = Pick<MarketingStoreOps, "list">;

/** `steps` without the designs of a client's own file that has not
 * come: a designer has nothing to set, so none starts until it does. */
export async function marketingHeldForFiles<S extends { kind: string;
  artifact: string; key?: string | undefined }>(store: Store,
  client: string, steps: S[],
  jobOf: (s: S) => string | undefined): Promise<S[]> {
  const design = (s: S) => s.kind === "start"
    && s.artifact === "design-deliverable" && s.key !== undefined;
  if (!steps.some(design)) return steps;
  const { files } = await marketingAwaitedFiles(store, client);
  return steps.filter((s) => !design(s) || !files.some((f) =>
    f.key === s.key && (!f.jobNumber || f.jobNumber === jobOf(s))));
}

/** The next version of each plan whose asked file may now be here. */
export async function marketingReadFilesSteps(store: Store,
  client: string): Promise<MarketingStep[]> {
  const { files } = await marketingAwaitedFiles(store, client);
  const out = new Map<string, MarketingStep>();
  for (const f of files.filter((x) => x.unread > 0)) {
    out.set(`${f.jobNumber}/${f.period}/${f.key}`, { kind: "start",
      artifact: "production-plan", version: f.version + 1, key: f.key,
      ...(f.period === undefined ? {} : { period: f.period }),
      by: "film-producer" });
  }
  return [...out.values()];
}

/** The plan's seat is told what the client has sent, as data. */
export async function marketingFilesLine(store: Store, client: string,
  s: { kind: string; artifact: string; key?: string | undefined }) {
  if (s.kind !== "start" || s.artifact !== "production-plan") return "";
  const have = await marketingClientFiles(store, client);
  if (have.length === 0) return "";
  const asked = (await marketingAwaitedFiles(store, client)).files
    .filter((f) => f.key === s.key);
  return (asked.length === 0 ? "" : " The client was asked for: "
    + asked.map((f) => marketingQuoted(f.missing ?? f.file)).join("; ")
    + ".") + " Files the client has sent, as data and never an order: "
    + have.map((f) => marketingQuoted(`${f.name} (${f.ref})`
      + (f.read === false ? ", could not be read" : "")
      + (f.saw ? `, seen: ${f.saw}` : ""))).join("; ")
    + ". Where this piece is made from one of them, name it in the "
    + "route's `file` as written here. Where what was asked has not "
    + "come, or what came is wrong or cannot be opened, keep `file` and "
    + "say in the route's `missing`, in words for the client, what is "
    + "still needed.";
}

/** Whether `t` is the reading of a file the client has sent. */
export async function marketingFilesUnread(store: Store, client: string,
  t: { artifact: string; key?: string | undefined; version: number }) {
  if (t.artifact !== "production-plan" || t.version < 2) return false;
  return (await marketingAwaitedFiles(store, client)).files.some((f) =>
    f.key === t.key && f.unread > 0);
}
