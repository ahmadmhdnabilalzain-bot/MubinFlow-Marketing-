// The tools one step is shown: chosen by code from the task's step
// and artifact (and a named loop), never by the model. The table is
// `tool-rules.ts`; the lifecycle files say which documents are
// released. An unknown step name is a maker's step (the widest one a
// maker has), never all the tools.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingTask } from "@payroll/contract";
import {
  ALWAYS, LOOPS, RULES, STEP_KINDS, type StepKind,
} from "./tool-rules";

/** The prefix of a step that names a loop instead of a lifecycle step. */
export const LOOP_PREFIX = "loop-";

let released: { root: string; ids: Set<string> } | undefined;

/** The documents whose lifecycle row asks for a release. */
export function releasedArtifacts(root: string): Set<string> {
  if (released?.root === root) return released.ids;
  const dir = path.join(root, "org", "lifecycle");
  const ids = new Set<string>();
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    const rows = (JSON.parse(readFileSync(path.join(dir, f), "utf8")) as {
      artifacts: Record<string, { release?: boolean }> }).artifacts;
    for (const [id, row] of Object.entries(rows)) {
      if (row.release === true) ids.add(id);
    }
  }
  released = { root, ids };
  return ids;
}

let outward: { root: string; roles: Set<string> } | undefined;

/** The roles whose release policy has a class that reaches beyond the
 * agency (anything but `internal`): only they ask to act outwardly. */
export function outwardRoles(root: string): Set<string> {
  if (outward?.root === root) return outward.roles;
  const dir = path.join(root, "org", "release-policy");
  const roles = new Set<string>();
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
    const d = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as {
      agent?: string; classes?: { kind: string }[] };
    if (d.agent && d.agent !== "all"
      && (d.classes ?? []).some((c) => c.kind !== "internal")) {
      roles.add(d.agent);
    }
  }
  outward = { root, roles };
  return roles;
}

/** What kind of step a task is: its own name when it is one, a
 * consult by its artifact, else a maker's `start`. */
export function stepKindOf(t: Pick<MarketingTask, "step" | "artifact">):
  StepKind {
  if ((t.artifact as string) === "consult") return "consult";
  const known = STEP_KINDS as readonly string[];
  return known.includes(t.step) ? t.step as StepKind : "start";
}

/** The loop a task names, if it names one. */
export function loopOf(t: Pick<MarketingTask, "step">): string | undefined {
  if (!t.step.startsWith(LOOP_PREFIX)) return undefined;
  const name = t.step.slice(LOOP_PREFIX.length);
  return Object.hasOwn(LOOPS, name) ? name : undefined;
}

/** The names of the custom tools this step is shown, in the table's
 * order (the order of the contract), so that the list is the same on
 * every turn of the run and the cached prefix holds. */
export function toolNamesFor(root: string, agent: string,
  t: Pick<MarketingTask, "step" | "artifact">): string[] {
  const loop = loopOf(t);
  if (loop) {
    const set = new Set<string>([...ALWAYS, ...LOOPS[loop]!]);
    return Object.keys(RULES).filter((n) => set.has(n));
  }
  const kind = stepKindOf(t);
  // a maker asks for a release only where the document is released and
  // its role has an outward class to ask for
  const rel = releasedArtifacts(root).has(t.artifact)
    && outwardRoles(root).has(agent);
  return Object.entries(RULES).filter(([, r]) => {
    const roleOk = !r.roles || r.roles.includes(agent);
    const artOk = !r.artifacts || r.artifacts.includes(t.artifact);
    const base = r.kinds.includes(kind) && roleOk && artOk;
    const maker = rel && (r.whenRelease?.includes(kind) ?? false);
    const also = (r.also ?? []).some((a) => a.roles.includes(agent)
      && a.kinds.includes(kind));
    const talk = kind === "start" && (r.onTalk?.includes(t.artifact) ?? false);
    return base || maker || also || talk;
  }).map(([n]) => n);
}
