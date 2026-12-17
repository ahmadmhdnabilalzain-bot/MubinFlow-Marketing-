// The pictures filed for each reference of the floor (LEDGER 4nt),
// read from org/visual-evidence.json (or MF_VISUAL_EVIDENCE) each time
// a gate asks, so a new capture counts at once. A missing or unreadable
// file is refused as a missing reference (LEDGER 4ny): never read as
// "nothing seen", never a smaller set.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  marketingVisualEvidenceOf, type MarketingVisualEvidence,
} from "@payroll/contract";
import {
  marketingEnsureReferences, type MarketingPorts,
} from "@payroll/marketing/marketing";

/** The file's place: the variable, else org/ up from where we run. */
export function evidenceFile(env: Record<string, string | undefined> =
  process.env, from: string = process.cwd()): string | null {
  if (env.MF_VISUAL_EVIDENCE) return env.MF_VISUAL_EVIDENCE;
  for (let d = from, i = 0; i < 6; i++, d = path.dirname(d)) {
    const f = path.join(d, "org", "visual-evidence.json");
    if (existsSync(f)) return f;
  }
  return null;
}

export function readEvidence(file = evidenceFile()):
  MarketingVisualEvidence {
  if (file === null) {
    throw new Error("references missing: evidence: no "
      + "org/visual-evidence.json found");
  }
  marketingEnsureReferences({ evidence: true },
    { env: { ...process.env, MF_VISUAL_EVIDENCE: file } });
  return marketingVisualEvidenceOf(JSON.parse(readFileSync(file, "utf8")));
}

/** Gives a host's ports the evidence, read when each gate asks. */
export function withEvidence<P extends MarketingPorts>(ports: P): P {
  Object.defineProperty(ports, "visualEvidence", { configurable: true,
    enumerable: true, get: () => readEvidence() });
  return ports;
}
