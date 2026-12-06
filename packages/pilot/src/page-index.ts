// Lookups over the run's records, shared by the plain-words account.
import type { RunEvent } from "@payroll/marketing-runner";
import { docId } from "./page-docs";
import type { RunData } from "./page-data";
import { esc } from "./page-html";

type Rec = Record<string, any>;
type Tool = Extract<RunEvent, { kind: "tool" }>;

/** A link to a document version. */
export const docLink = (artifact: string, version: number) =>
  `<a href="#${docId(`${artifact}@${version}`)}">${esc(artifact)} `
  + `version ${version}</a>`;

/** A link to an agent's task. */
export const runLink = (t: Rec, text?: string) =>
  `<a href="#run-${esc(t.id)}">${esc(text ?? `the ${t.agent}'s run`)}</a>`;

/** The stored document of an artifact and version. */
export const docOf = (d: RunData, artifact: string, version: number) =>
  d.docs.find((x) => x.key === `${artifact}@${version}`)?.record;

/** The task that made a document version: the first start or submit. */
export function makerOf(d: RunData, artifact: string, version: number) {
  return d.tasks.find((t) => t.task.artifact === artifact
    && ((t.task.step === "start" && t.task.version === version)
      || (t.task.step === "submit" && t.task.version + 1 === version)))
    ?.task;
}

/** Every tool call of every attempt at a task. */
export function callsOf(d: RunData, taskId: string): Tool[] {
  const t = d.tasks.find((x) => x.task.id === taskId);
  return (t?.attempts ?? []).flatMap((a) => a.events)
    .filter((e): e is Tool => e.kind === "tool");
}

/** The pack files an agent read in a task. */
export function packsOf(d: RunData, taskId: string): string[] {
  const t = d.tasks.find((x) => x.task.id === taskId);
  const read = (t?.attempts ?? []).flatMap((a) => a.events).flatMap((e) =>
    e.kind === "end" ? e.packFilesRead : []);
  return [...new Set(read)];
}

/** The documents an agent opened in a task, as the tool was asked. */
export function readsOf(d: RunData, taskId: string):
  { artifact: string; version?: number }[] {
  return callsOf(d, taskId).filter((c) => c.name === "artifact_read")
    .map((c) => c.input as { artifact: string; version?: number })
    .filter((i) => typeof i?.artifact === "string");
}

/** The calendar rows of the slot a piece key names (`rim-202612-001`
 * is the slot `rim_202612_001`), with the calendar they are in. */
export function slotOf(d: RunData, key: string | undefined) {
  if (!key) return undefined;
  const id = key.replace(/-/g, "_");
  for (const x of d.docs.filter((y) =>
    y.record.envelope.artifact === "content-calendar")) {
    const rows = Object.entries(x.record.body as Rec).flatMap(([k, v]) =>
      Array.isArray(v) ? v.filter((r: Rec) => r?.id === id)
        .map((r: Rec) => ({ part: k, row: r })) : []);
    if (rows.length) return { calendar: x.record.envelope, rows, id };
  }
  return undefined;
}

/** Every document a version was built from, nearest first, once. */
export function chainOf(d: RunData, artifact: string, version: number,
  seen = new Set<string>()): { artifact: string; version: number }[] {
  const doc = docOf(d, artifact, version);
  const out: { artifact: string; version: number }[] = [];
  for (const b of (doc?.envelope.builtFrom ?? []) as Rec[]) {
    const k = `${b.artifact}@${b.version}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ artifact: b.artifact, version: b.version },
      ...chainOf(d, b.artifact, b.version, seen));
  }
  return out;
}
