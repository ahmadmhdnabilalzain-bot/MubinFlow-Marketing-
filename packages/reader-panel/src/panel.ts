// The panel: three blind readers, a comparing call, at most two
// rewrite rounds, and risk classes that are refused, never passed.
import type {
  ModelSession, RunLimits,
} from "@payroll/marketing-runner";
import { join } from "node:path";
import type { Ask } from "./ask";
import { repoRoot } from "./repo-root";
import { loadPack } from "./prompts";
import { compare, readOne, type Where } from "./reader";
import { riskHits } from "./risk";
import type {
  Finding, PanelResult, Piece, ReaderId, ReadingRecord, RiskHit,
  Verdict,
} from "./types";

export const READERS: ReaderId[] = ["editor", "gulf", "back-translation"];
export const MAX_REWRITES = 2;

export type Returned = { findings: Finding[]; notes: string[] };

export type PanelOptions = {
  session: ModelSession;
  /** The model name kept on every record. */
  model: string;
  limits?: RunLimits;
  /** The folder holding the packs; default is this repository's. */
  skillsRoot?: string;
  /** The writer. Gets the findings back; returns the new lines.
   * Without it, a first failure is a refusal. */
  rewrite?: (piece: Piece, back: Returned) => Promise<string[]>;
  now?: () => Date;
};

const LIMITS: RunLimits = {
  maxTurns: 4, maxSeconds: 180, maxCostMicros: 2_000_000,
};
const defaultSkills = () => join(repoRoot(), "skills");

const last = (rs: ReadingRecord[]) => rs[rs.length - 1]!;

type Round = {
  records: ReadingRecord[]; verdicts: Verdict[]; findings: Finding[];
  notes: string[]; risks: RiskHit[]; drift: boolean;
};

async function oneRound(a: Ask, root: string, p: Piece, w: Where):
  Promise<Round> {
  const read = await Promise.all(READERS.map(async (id) =>
    readOne(a, id, await loadPack(root, id), p, w)));
  const records = read.flat();
  const back = last(read[2]!);
  const cmp = back.ok && back.english
    ? await compare(a, p.intent, back.english, w) : [];
  records.push(...cmp);
  const final = [...read.map(last), ...cmp.slice(-1)];
  const verdicts = final.map((r) => (r.ok ? r.verdict! : "failed"));
  const notes = final.filter((r) => !r.ok).map((r) =>
    `${r.reader}: reading failed (${r.error})`);
  const risks: RiskHit[] = [];
  for (const r of final) {
    for (const f of r.findings) {
      if (f.risk !== "none" && r.reader !== "compare") {
        risks.push({ risk: f.risk, line: f.line, span: f.span,
          by: r.reader as ReaderId });
      }
    }
  }
  const drift = cmp.length === 0 || last(cmp).drift !== false;
  return { records, verdicts, risks, drift, notes,
    findings: final.flatMap((r) => r.findings) };
}

const cost = (rs: ReadingRecord[]) =>
  rs.reduce((n, r) => n + r.costMicros, 0);

/** Reads a finished piece. Passes only when all three readers pass and
 * the back-translation shows no drift. */
export async function readPanel(piece: Piece, o: PanelOptions):
  Promise<PanelResult> {
  const a: Ask = { session: o.session, model: o.model,
    limits: o.limits ?? LIMITS };
  const now = o.now ?? (() => new Date());
  const records: ReadingRecord[] = [];
  let cur = piece;
  let findings: Finding[] = [];
  for (let round = 1; ; round++) {
    const done = (status: PanelResult["status"], risks: RiskHit[]):
      PanelResult => ({ status, rounds: round - 1, lines: cur.lines,
      findings, risks, records, costMicros: cost(records) });
    const listed = riskHits(cur.lines);
    if (listed.length > 0) return done("refused-risky", listed);
    const r = await oneRound(a, o.skillsRoot ?? defaultSkills(), cur,
      { round, now });
    records.push(...r.records);
    findings = r.findings;
    const res = { ...done("refused", r.risks), rounds: round };
    if (r.risks.length > 0) return { ...res, status: "refused-risky" };
    if (r.verdicts.every((v) => v === "passed") && !r.drift) {
      return { ...res, status: "passed" };
    }
    if (round > MAX_REWRITES || !o.rewrite) return res;
    const lines = await o.rewrite(cur, { findings: r.findings,
      notes: r.notes.concat(r.drift ? ["the meaning drifted"] : []) });
    cur = { ...cur, lines };
  }
}
