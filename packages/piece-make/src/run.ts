// What every path shares: the context of a piece being made, the way a
// stop is told (the stage, the reason, what to fix), and the result.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getProfile, type DeliveryProfile }
  from "@payroll/marketing-delivery-profiles";
import type { GateResult, PieceMeasures } from "@payroll/marketing-beat-gate";
import type { PieceCost, PieceSpec } from "@payroll/marketing-spec-cost";
import { Ledger, SpendStop } from "./ledger";
import type { Bought } from "./takes";
import { Log } from "./log";
import { PIECE_PARALLEL, Pool } from "./par";
import type { Canvas } from "./overlay";
import type { PieceMade, PieceStopped, Refs, Seams, Stage }
  from "./types";

export interface Ctx {
  spec: PieceSpec; sheet: PieceCost; refs: Refs; seams: Seams;
  profile: DeliveryProfile; canvas: Canvas; dir: string;
  ledger: Ledger; log: Log;
  /** The calls of this piece in flight, at most `refs.parallel`. */
  pool: Pool;
  /** The beat gate's fixes of the make before, for the next make. */
  fixes: string[];
  /** Takes paid for so far: a remake reuses them. */
  bought: Bought;
}

/** A stop at a stage, with what to change. */
export class Stop extends Error {
  constructor(readonly stage: Stage, reason: string,
    readonly fixes: string[] = [], readonly gate: GateResult | null = null,
    readonly file: string | null = null) { super(reason); }
}

export function context(spec: PieceSpec, sheet: PieceCost, refs: Refs,
  seams: Seams): Ctx {
  const profile = getProfile(refs.network);
  if (!profile) throw new Stop("plan", `no delivery profile ${refs.network}`);
  const d = profile.pixels?.deliver;
  if (!d) throw new Stop("plan", `${profile.id} states no delivered size`);
  if (sheet.width !== d.w || sheet.height !== d.h) {
    throw new Stop("plan", `the sheet is for ${sheet.width}x${sheet.height}`
      + `; ${profile.id} delivers ${d.w}x${d.h}`);
  }
  if (sheet.id !== spec.id) {
    throw new Stop("plan", `the sheet is for ${sheet.id}, not ${spec.id}`);
  }
  const dir = path.join(refs.work, spec.id);
  fs.mkdirSync(dir, { recursive: true });
  return { spec, sheet, refs, seams, profile, dir, log: new Log(),
    canvas: { width: d.w, height: d.h, fps: profile.frameRate?.deliver ?? 30 },
    ledger: new Ledger(sheet.lines), fixes: [], bought: new Map(),
    pool: new Pool(refs.parallel ?? PIECE_PARALLEL) };
}

export const sha256 = (f: string) => createHash("sha256")
  .update(fs.readFileSync(f)).digest("hex");

/** A stop turned into the result the caller sees. */
export function stopped(c: Ctx | null, spec: PieceSpec, e: unknown,
  sheet: PieceCost): PieceStopped {
  const empty = new Ledger(sheet.lines).report();
  const base = { ok: false as const, id: spec.id,
    spend: c ? c.ledger.report() : empty, log: c ? c.log.entries : [] };
  if (e instanceof SpendStop) {
    c?.log.add("spend", `stopped: ${e.reason}`);
    return { ...base, stage: "spend", reason: e.reason, fixes: [],
      gate: null, file: null, log: c?.log.entries ?? [] };
  }
  if (e instanceof Stop) {
    c?.log.add(e.stage, `stopped: ${e.message}`);
    return { ...base, stage: e.stage, reason: e.message, fixes: e.fixes,
      gate: e.gate, file: e.file, log: c?.log.entries ?? [] };
  }
  const m = e instanceof Error ? e.message : String(e);
  c?.log.add("error", m);
  return { ...base, stage: "render", reason: m, fixes: [], gate: null,
    file: null, log: c?.log.entries ?? [] };
}

export function made(c: Ctx, files: string[], m: PieceMeasures,
  g: GateResult, route: string, renderMs: number): PieceMade {
  return { ok: true, id: c.spec.id, kind: c.spec.kind,
    file: files[0] as string, files, sha256: files.map(sha256),
    width: m.width, height: m.height, route, gate: g,
    spend: c.ledger.report(), log: c.log.entries, measures: m, renderMs };
}
