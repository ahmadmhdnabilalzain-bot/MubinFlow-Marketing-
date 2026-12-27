// Every check of the floor-guidelines run that can be made before a
// paid call, and the rehearsal receipt (LEDGER 4mq): "do the runs only
// when you are 100% sure there won't be any interruptions". The
// preflight asks of the study, the seats, the plan, the cost, the
// folders and the relay everything the run would meet; the receipt says
// a rehearsal of the same inputs passed within the hour. A live run
// without both does not start.
import {
  existsSync, mkdirSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import {
  floorInputsHash, floorPlan, floorTimeoutProblems, floorWorstCaseUsd,
  floorCheckerCeilings, marketingFloorCheckerCeilingUsd, type FloorCall,
  type FloorPrices,
} from "./floor-guide-guard";
import { MARKETING_FLOOR_LIMITS } from "./floor-guide-limits";
import { floorBatches, floorPartsDir } from "./floor-guide-parts";
import {
  floorGeneralPrompt, floorHasArabic, floorPromptKey, floorSectorsPrompt,
  readFloorGeneralPart,
} from "./floor-guide-prompts";
import { marketingFloorSeatsRefusal } from "./floor-guide-seats";
import {
  marketingReadFloorStudy, MARKETING_FLOOR_DIR,
  type MarketingFloorStudy,
} from "./floor-guide-study";
import { marketingUncapped } from "./claude-uncapped";
import type { MarketingCouncilMember } from "./council-types";

/** A request holds 20 MB at most; far less is asked. */
const MAX_PROMPT_CHARS = 2_000_000;
/** A provider's cost in USD to the cent, for a message. */
const usd = (x: number) => new Intl.NumberFormat("en", {
  minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);
const JOB = /^(C-\d{4}-J\d{3}|INT-[a-z0-9][a-z0-9-]*)$/;

export type FloorPreflightIn = {
  root: string; floorDir?: string; job: string;
  writer: Pick<MarketingCouncilMember, "id" | "vendor" | "model">;
  checker: Pick<MarketingCouncilMember, "id" | "vendor" | "model">;
  prices: FloorPrices;
  /** The job's cap and what it has spent; null when it has no cap. */
  cap: { capUsd: number; spentUsd: number } | null;
  partsDir?: string; outDir?: string;
  live: boolean;
};
export type FloorPreflight = { problems: string[]; worstUsd: number;
  /** The checker's own ceiling, on Claude, apart from the cap. */
  checkerCeilingUsd: number;
  inputsHash: string; plan: FloorCall[]; study: MarketingFloorStudy | null };

/** What the plan is, with the batches built from the general part when
 * that part is already kept (a resumed run), and the keys already kept. */
export function floorResumedPlan(s: MarketingFloorStudy,
  partsDir: string | undefined, model: string):
  { plan: FloorCall[]; saved: Set<string> } {
  const plan = floorPlan(s);
  const saved = new Set<string>();
  const store = partsDir === undefined ? undefined
    : floorPartsDir(partsDir, model);
  const got = store?.get(floorPromptKey(floorGeneralPrompt(s)));
  if (got === undefined) return { plan, saved };
  try {
    const general = readFloorGeneralPart(got);
    saved.add(floorPromptKey(floorGeneralPrompt(s)));
    for (const b of floorBatches(s)) {
      const k = floorPromptKey(floorSectorsPrompt(b, general));
      if (store?.get(k) !== undefined) saved.add(k);
    }
  } catch { /* a kept part that does not read is asked again */ }
  return { plan, saved };
}

const writable = (dir: string): string | null => {
  try {
    // a check leaves nothing behind: what it made, it takes away
    const made = mkdirSync(dir, { recursive: true });
    const f = path.join(dir, `.probe-${process.pid}`);
    writeFileSync(f, "x");
    rmSync(f);
    if (made) rmSync(made, { recursive: true, force: true });
    return null;
  } catch (e) { return `${dir} is not writable: ${String(e)}`; }
};

/** Every check made before a paid call. `problems` is empty when the
 * run may go on; nothing here makes a paid call. */
export function marketingFloorPreflight(i: FloorPreflightIn):
  FloorPreflight {
  const problems: string[] = [];
  let study: MarketingFloorStudy | null = null;
  try {
    study = marketingReadFloorStudy(i.root, i.floorDir ?? MARKETING_FLOOR_DIR);
  } catch (e) { problems.push(String((e as Error).message)); }
  const bad = marketingFloorSeatsRefusal(i.writer, i.checker);
  if (bad !== null) problems.push(`seats: ${bad}`);
  if (!JOB.test(i.job)) problems.push(`job ${i.job} is not a job number`);
  if (study === null) {
    return { problems, worstUsd: 0, checkerCeilingUsd: 0, inputsHash: "",
      plan: [], study };
  }
  const { plan, saved } = floorResumedPlan(study, i.partsDir,
    i.writer.model);
  problems.push(...floorTimeoutProblems(plan));
  for (const c of plan) {
    if (floorHasArabic(c.prompt)) problems.push(`${c.name}: Arabic script `
      + "in a question to Gemini (LEDGER 4mn)");
    if (c.prompt.length > MAX_PROMPT_CHARS) {
      problems.push(`${c.name}: the question is too long to send`);
    }
  }
  const worstUsd = floorWorstCaseUsd(plan, i.prices, saved,
    floorCheckerCeilings(study));
  if (i.live) problems.push(...liveProblems(i, worstUsd));
  for (const dir of [i.partsDir, i.outDir, path.join(i.root,
    i.floorDir ?? MARKETING_FLOOR_DIR)]) {
    if (dir !== undefined) {
      const w = writable(dir);
      if (w !== null) problems.push(w);
    }
  }
  return { problems, worstUsd, plan, study,
    checkerCeilingUsd: marketingFloorCheckerCeilingUsd(study),
    inputsHash: floorInputsHash(
    study, floorPlan(study), { writer: i.writer.model,
      checker: i.checker.model }) };
}

/** What only a live run needs: a cap that covers the worst case of all
 * that is left to do. */
function liveProblems(i: FloorPreflightIn, worstUsd: number): string[] {
  const out: string[] = [];
  // LEDGER 4nd: no cap applies to Claude seats; the worst case and the
  // spend are still printed by the tool, for information
  if ([i.writer, i.checker].every((m) => marketingUncapped(m.vendor))) {
    return out;
  }
  if (i.cap === null) out.push("the job has no cap (order-file/cap.json)");
  else if (i.cap.spentUsd + worstUsd > i.cap.capUsd) {
    out.push(`the cap USD ${i.cap.capUsd} does not cover the worst case: `
      + `USD ${usd(i.cap.spentUsd)} spent and up to USD `
      + `${usd(worstUsd)} more (the writer's and the checker's planned `
      + `calls at their ceilings, every round back used, and the run's `
      + `failure budget of `
      + `${MARKETING_FLOOR_LIMITS.failureBudget} spent on the dearest `
      + "call again)");
  }
  return out;
}

export type FloorReceipt = { inputsHash: string; at: string;
  rehearsal: Record<string, unknown> };

export function marketingFloorWriteReceipt(file: string, r: FloorReceipt):
  void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(r, null, 1)}\n`);
}

/** Why a live run may not start on this receipt: none, an old one, or
 * one made for other inputs. [] when it may. */
export function marketingFloorReceiptProblems(file: string,
  inputsHash: string, nowMs: number, maxAgeMs = 3_600_000): string[] {
  if (!existsSync(file)) {
    return ["no rehearsal passed: run --rehearse first (LEDGER 4mq)"];
  }
  let r: Partial<FloorReceipt>;
  try { r = JSON.parse(readFileSync(file, "utf8")); } catch {
    return ["the rehearsal receipt cannot be read: rehearse again"];
  }
  const at = Date.parse(r.at ?? "");
  if (Number.isNaN(at) || nowMs - at > maxAgeMs || at > nowMs + 60_000) {
    return ["the rehearsal is older than an hour: rehearse again"];
  }
  return r.inputsHash === inputsHash ? []
    : ["the rehearsal was of other inputs (the study, the questions, the "
      + "seats or the limits changed): rehearse again"];
}
