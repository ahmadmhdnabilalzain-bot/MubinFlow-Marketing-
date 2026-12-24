// The pack gates (5bc): the check scripts our guides carry, run by code
// on what an agent makes. One registry (org/pack-script-gates.json),
// one runner. A fault refuses the document with the finding in plain
// words; the page checks run on the files of a site build.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import { repoRoot } from "../memory/repo-root";
import type { MarketingStoreOps } from "../ports";
import {
  BUILD_GATES, SITE_GATES, type BuiltFile,
} from "./pack-gate-builds";
import { OTHER_GATES } from "./pack-gate-other";
import { WORD_GATES, type Found } from "./pack-gate-words";
import type { Body } from "./pack-gate-pieces";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

export type PackGate = { script: string; kind: string; artifacts: string[];
  at?: "site-build" };
export const MARKETING_PACK_GATES: PackGate[] = JSON.parse(readFileSync(
  join(repoRoot(), "org/pack-script-gates.json"), "utf8")).gates;
const RUNNERS = { ...WORD_GATES, ...OTHER_GATES, ...BUILD_GATES };
export const MARKETING_PACK_ADAPTERS: Record<string, unknown> =
  { ...RUNNERS, ...SITE_GATES };

const scriptUrl = (id: string) => {
  const [pack, name] = id.split("/");
  return pathToFileURL(
    join(repoRoot(), `skills/${pack}/scripts/${name}.mjs`)).href;
};

// The scripts are read from the repository at run time, never bundled.
const loaded = (script: string) => import(/* turbopackIgnore: true */
  /* webpackIgnore: true */ /* @vite-ignore */ scriptUrl(script));

function gather(all: Found, got: Found) {
  all.faults.push(...got.faults);
  all.advice.push(...got.advice);
}

/** Runs every gate of an artifact on a body. A script that cannot load
 * or throws is the caller's error: it is never read as a pass. */
/** Checks that only find words: their findings are notes for a reader
 * that judges by meaning, never a refusal of their own (5br). */
export const MARKETING_WORD_CHECKS = ["copywriter/promise-check",
  "arabic-editor/sector-claims-scan", "arabic-editor/dialect-markers"];

export async function marketingRunPackGates(artifact: string, body: Body,
  only: (script: string) => boolean = () => true): Promise<Found> {
  const all: Found = { faults: [], advice: [] };
  for (const g of MARKETING_PACK_GATES) {
    if (!g.artifacts.includes(artifact) || !only(g.script)) continue;
    const run = RUNNERS[g.script];
    if (!run) throw new Error(`no runner for the pack gate ${g.script}`);
    gather(all, run(await loaded(g.script), body, artifact));
  }
  return all;
}

/** The page checks, on the files a site build made. */
export async function marketingRunSiteGates(files: BuiltFile[]):
  Promise<Found> {
  const all: Found = { faults: files.filter((f) => f.unread)
    .map((f) => `${f.path}: over 2 MB, not checked: make it smaller`),
    advice: [] };
  const read = files.filter((f) => !f.unread);
  for (const g of MARKETING_PACK_GATES) {
    if (g.at !== "site-build") continue;
    const run = SITE_GATES[g.script];
    if (!run) throw new Error(`no runner for the pack gate ${g.script}`);
    gather(all, run(await loaded(g.script), read));
  }
  return all;
}

/** The page checks' faults on what the task built; no build is one. */
async function builtFaults(env: MarketingToolEnv): Promise<string[]> {
  const files = await env.opts.workspace?.builtFiles(
    { client: env.run.client, task: env.run.task.id });
  if (!files?.length) return ["nothing is built to check"];
  return (await marketingRunSiteGates(files)).faults;
}

/** The submit check: the faults as one refusal, or null. */
export async function marketingPackGateCheck(env: MarketingToolEnv,
  _tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const { artifact } = i.document.envelope;
  const { faults } = await marketingRunPackGates(artifact, i.document.body);
  if (artifact === "landing-page-build") {
    faults.push(...await builtFaults(env));
  }
  if (faults.length === 0) return null;
  // Every finding is told: the agent mends them in one revision.
  return marketingToolNo("not-ready", `${faults.join("; ")}. Mend the words `
    + "named and keep the rest");
}

/** What a clean answer still has to tell. */
export async function marketingPackGateNotes(artifact: string, body: Body) {
  const { advice } = await marketingRunPackGates(artifact, body);
  return advice.length ? { advice } : {};
}
