// The panel: three blind readers, a comparing call, at most three
// rewrite rounds, and risk classes that are refused, never passed. Each
// reader's refusal is a talk with the writer (talks.ts).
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
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import {
  marketingTalkMemory, type MarketingTalkSeats, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { lifts, PanelTalks } from "./talks";

export const READERS: ReaderId[] = ["editor", "gulf", "back-translation"];
export const MAX_REWRITES = MARKETING_TALK_ROUNDS;

export type Returned = { findings: Finding[]; notes: string[] };
/** The writer's new lines and its own words on what it changed; a
 * rewrite with no words is not taken. */
export type Rewritten = { lines: string[]; words: string };

export type PanelOptions = {
  /** Whose piece is read. */
  client: string;
  session: ModelSession;
  /** The model name kept on every record. */
  model: string;
  limits?: RunLimits;
  /** The folder holding the packs; default is this repository's. */
  skillsRoot?: string;
  /** The writer. Gets the findings back; returns the new lines.
   * Without it, a first failure is a refusal. */
  rewrite?: (piece: Piece, back: Returned) => Promise<Rewritten>;
  now?: () => Date;
  /** Where the talks are kept, to carry them into another reading. */
  talks?: MarketingTalkShelf;
  /** What the piece is, so its talks are not taken for another's;
   * without it, its channel and intent. */
  matter?: string;
  /** The writer's words on a rewrite made since the last reading. */
  rewritten?: string;
  /** Rules a talk that goes up; without it the talk stays open. */
  ruler?: MarketingTalkSeats;
};

const LIMITS: RunLimits = {
  maxTurns: 4, maxSeconds: 180, maxCostMicros: 2_000_000,
};
const defaultSkills = () => join(repoRoot(), "skills");

const last = (rs: ReadingRecord[]) => rs[rs.length - 1]!;

type Round = {
  final: ReadingRecord[];
  records: ReadingRecord[]; verdicts: Verdict[]; findings: Finding[];
  notes: string[]; risks: RiskHit[]; drift: boolean; mute: boolean;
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
  const mute = records.some((r) => r.mute && final.includes(r));
  return { records, final, verdicts, risks, drift, notes, mute,
    findings: final.flatMap((r) => r.findings) };
}

const cost = (rs: ReadingRecord[]) =>
  rs.reduce((n, r) => n + r.costMicros, 0);

/** Reads a finished piece. Passes only when all three readers pass and
 * the back-translation shows no drift. */
export async function readPanel(piece: Piece, o: PanelOptions):
  Promise<PanelResult> {
  const a: Ask = { client: o.client, session: o.session, model: o.model,
    limits: o.limits ?? LIMITS };
  const now = o.now ?? (() => new Date());
  const records: ReadingRecord[] = [];
  let cur = piece;
  let findings: Finding[] = [];
  const talks = new PanelTalks(o.talks ?? marketingTalkMemory(),
    o.matter ?? `${piece.channel}:${piece.intent}`);
  if (o.rewritten) {
    const at = now().toISOString();
    const rulings = o.rewrite ? await talks.owedAgain(cur.lines, at) : [];
    if (rulings.length > 0) {
      const got = await o.rewrite!(cur, { findings: [], notes: rulings });
      if (got.words.trim()) {
        await talks.answer(got.words, at, got.lines);
        cur = { ...cur, lines: got.lines };
      }
    }
    await talks.answer(o.rewritten, at, cur.lines);
  }
  for (let round = 1; ; round++) {
    // the talks are added by `end`, the one way out
    type Read = Omit<PanelResult, "talks">;
    const done = (status: PanelResult["status"], risks: RiskHit[]): Read =>
      ({ status, rounds: round - 1, lines: cur.lines, findings, risks,
        records, costMicros: cost(records) });
    const end = async (res: Read, seen?: Round):
      Promise<PanelResult> => {
      // an open talk nobody answered goes up: no word is made for anyone
      const lifted = res.status !== "passed" || await talks.held() !== null
        ? await talks.finish(o.ruler, () => now().toISOString(), cur.lines)
        : null;
      const held = await talks.held();
      const stands = res.status === "refused" && seen !== undefined
        && lifted !== null && lifted.size > 0
        && lifts(seen.final, seen.drift, lifted);
      const status = stands ? "passed" as const : res.status;
      return { ...res, talks: await talks.all(),
        status: status === "passed" && held !== null ? "refused" : status };
    };
    const listed = riskHits(cur.lines);
    if (listed.length > 0) return end(done("refused-risky", listed));
    const r = await oneRound(a, o.skillsRoot ?? defaultSkills(), cur,
      { round, now });
    records.push(...r.records);
    findings = r.findings;
    await talks.read(r.final, r.drift, { writer: o.rewrite !== undefined,
      at: now().toISOString() });
    const faulted = r.final.some((x) => x.ok && x.verdict !== "passed");
    const res = { ...done("refused", r.risks), rounds: round,
      ...(r.mute && !faulted
        ? { unread: r.notes.join("; ") } : {}) };
    if (r.risks.length > 0) return end({ ...res, status: "refused-risky" });
    if (r.verdicts.every((v) => v === "passed") && !r.drift) {
      return end({ ...res, status: "passed" });
    }
    if (round > MAX_REWRITES || !o.rewrite) return end(res, r);
    const got = await o.rewrite(cur, { findings: r.findings,
      notes: r.notes.concat(r.drift ? ["the meaning drifted"] : []) });
    if (!got.words.trim()) return end(res, r);
    await talks.answer(got.words, now().toISOString(), got.lines);
    cur = { ...cur, lines: got.lines };
  }
}
