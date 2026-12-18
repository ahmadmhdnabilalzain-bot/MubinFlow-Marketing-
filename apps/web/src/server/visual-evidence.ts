// The pictures filed for each reference of the floor (LEDGER 4nt),
// read from org/visual-evidence.json (or MF_VISUAL_EVIDENCE) each time
// a gate asks, so a new capture counts at once. A missing or unreadable
// file is refused as a missing reference (LEDGER 4ny): never read as
// "nothing seen", never a smaller set.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  MARKETING_REFERENCES, marketingAspectsOf, marketingNoteProblems,
  marketingVideoEvidence, marketingVisualEvidenceOf,
  type MarketingMotionNote, type MarketingNoteRules,
  type MarketingVisualEvidence,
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

/** The film references (LEDGER 4ov): each with a valid motion note is
 * seen and judged on motion; one without is left out, so it is not seen
 * and blocks a pass as a missing picture does. `org` is the folder that
 * holds org/visual-evidence.json. */
export function videoEvidence(org: string): MarketingVisualEvidence {
  const rf = path.join(org, "motion-note-rules.json");
  const out: Record<string, MarketingVisualEvidence[string]> = {};
  if (!existsSync(rf)) return out;
  const sf = path.join(org, "video-sheet.json");
  const rules = { ...JSON.parse(readFileSync(rf, "utf8")),
    ...(existsSync(sf) ? { sheet: JSON.parse(readFileSync(sf, "utf8")) }
      : {}) } as MarketingNoteRules;
  for (const r of MARKETING_REFERENCES) {
    const f = r.note ? path.join(org, "motion-notes", `${r.note}.json`)
      : null;
    if (!r.note || !f || !existsSync(f)) continue;
    const n = JSON.parse(readFileSync(f, "utf8")) as MarketingMotionNote;
    if (n.sha256 !== r.note || marketingNoteProblems(n, rules).length > 0) {
      continue;
    }
    out[r.id] = marketingVideoEvidence(r.note, r.kinds.flatMap(
      (k) => marketingAspectsOf(k)));
  }
  return out;
}

export function readEvidence(file = evidenceFile()):
  MarketingVisualEvidence {
  if (file === null) {
    throw new Error("references missing: evidence: no "
      + "org/visual-evidence.json found");
  }
  marketingEnsureReferences({ evidence: true },
    { env: { ...process.env, MF_VISUAL_EVIDENCE: file } });
  return { ...videoEvidence(path.dirname(file)),
    ...marketingVisualEvidenceOf(JSON.parse(readFileSync(file, "utf8"))) };
}

/** Gives a host's ports the evidence, read when each gate asks. */
export function withEvidence<P extends MarketingPorts>(ports: P): P {
  Object.defineProperty(ports, "visualEvidence", { configurable: true,
    enumerable: true, get: () => readEvidence() });
  return ports;
}
