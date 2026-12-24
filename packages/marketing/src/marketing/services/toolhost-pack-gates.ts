// The pack gates (5bc): the check scripts our guides carry, run by code
// on what an agent submits. One registry (org/pack-script-gates.json),
// one runner. A fault refuses the document with the finding in plain
// words; a check without its input says so and never passes silently.
import { readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { OTHER_GATES } from "./pack-gate-other";
import { WORD_GATES, type Found } from "./pack-gate-words";
import type { Body } from "./pack-gate-pieces";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

const ROOT = new URL("../../../../../", import.meta.url);

export type PackGate = { script: string; kind: string; artifacts: string[] };
export const MARKETING_PACK_GATES: PackGate[] = JSON.parse(readFileSync(
  new URL("org/pack-script-gates.json", ROOT), "utf8")).gates;
export const MARKETING_PACK_ADAPTERS = { ...WORD_GATES, ...OTHER_GATES };

const scriptUrl = (id: string) => {
  const [pack, name] = id.split("/");
  return pathToFileURL(fileURLToPath(new URL(
    `skills/${pack}/scripts/${name}.mjs`, ROOT))).href;
};

/** Runs every gate of an artifact on a body. A script that cannot load
 * or throws is the caller's error: it is never read as a pass. */
export async function marketingRunPackGates(artifact: string, body: Body):
  Promise<Found> {
  const all: Found = { faults: [], advice: [], missing: [] };
  for (const g of MARKETING_PACK_GATES) {
    if (!g.artifacts.includes(artifact)) continue;
    const run = MARKETING_PACK_ADAPTERS[g.script];
    if (!run) throw new Error(`no runner for the pack gate ${g.script}`);
    const mod = await import(/* @vite-ignore */ scriptUrl(g.script));
    const got = run(mod, body, artifact);
    all.faults.push(...got.faults);
    all.advice.push(...got.advice);
    all.missing.push(...got.missing.map((m) => `${g.script} not run: ${m}`));
  }
  return all;
}

const SHOWN = 8;

/** The submit check: the faults as one refusal, or null. */
export async function marketingPackGateCheck(_env: MarketingToolEnv,
  _tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const { faults } = await marketingRunPackGates(
    i.document.envelope.artifact, i.document.body);
  if (faults.length === 0) return null;
  const more = faults.length - SHOWN;
  return marketingToolNo("not-ready", `${faults.slice(0, SHOWN).join("; ")}`
    + `${more > 0 ? `; and ${more} more` : ""}. Mend the words named and `
    + "keep the rest");
}

/** What a clean answer still has to tell: advice and checks not run. */
export async function marketingPackGateNotes(artifact: string, body: Body) {
  const { advice, missing } = await marketingRunPackGates(artifact, body);
  return { ...(advice.length ? { advice: advice.slice(0, SHOWN) } : {}),
    ...(missing.length ? { notChecked: missing } : {}) };
}
