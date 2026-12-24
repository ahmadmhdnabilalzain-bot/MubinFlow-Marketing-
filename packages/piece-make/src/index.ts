// piece-make: one PieceSpec to a finished, gated file. Every outside
// service sits behind a seam; the recorded forms make the tests.
import type { PieceCost, PieceSpec } from "@payroll/marketing-spec-cost";
import { makeReel } from "./reel";
import { context, stopped, Stop, type Ctx } from "./run";
import { makeStills } from "./stills";
import { SpendStop } from "./ledger";
import type { PieceResult, Refs, Seams } from "./types";

export type * from "./types";
export { Ledger, SpendStop } from "./ledger";
export { bestOf, judgeTakes, faultsOf } from "./choose";
export { measureTake } from "./measure";
export { localOcr, ocrReady } from "./ocr-local";
export { recordedTakes, type Fault } from "./recorded-takes";
export { recordedPictures, recordedSound, recordedVoice }
  from "./recorded-sound";
export { recordedJudge, recordedRefs } from "./recorded-gate";
export { soundCosts, takeCost } from "./recorded-costs";
export { liveTakes, type LiveTakes } from "./live-takes";
export { Pool, PIECE_PARALLEL } from "./par";

/** Most makes of one piece (LEDGER 4k): the first, and one more with the
 * beat gate's fixes. The refs may ask for fewer, never more. */
export const PIECE_MAKES_MAX = 2;

async function makeOnce(c: Ctx, spec: PieceSpec): Promise<PieceResult> {
  if (spec.kind === "reel") return makeReel(c);
  if (spec.kind === "carousel" || spec.kind === "picture"
    || spec.kind === "story") {
    return makeStills(c);
  }
  throw new Stop("plan", `a ${spec.kind} piece is not made here`);
}

/** Makes the piece the sheet was costed for. When the beat gate refuses
 * delivery and gives fixes, the piece is made again with them given to
 * the makers (LEDGER 4oi), up to `refs.makes` makes; the ledger runs on
 * through them, so the sheet's caps bind the whole. Never throws: a
 * stop is a result with its stage, its reason and what to fix. */
export async function makePiece(spec: PieceSpec, costSheet: PieceCost,
  refs: Refs, seams: Seams): Promise<PieceResult> {
  let c: Ctx | null = null;
  try {
    c = context(spec, costSheet, refs, seams);
    const most = Math.min(refs.makes ?? PIECE_MAKES_MAX, PIECE_MAKES_MAX);
    let refused: Stop | null = null;
    for (let n = 1; ; n += 1) {
      try { return await makeOnce(c, spec); } catch (e) {
        // A make the sheet cannot pay for leaves the gate's own refusal
        // as the result, with its fixes: that is what the operator needs.
        if (e instanceof SpendStop && refused !== null) {
          c.log.add("spend", `make ${n} stopped: ${e.reason}`);
          throw refused;
        }
        if (!(e instanceof Stop) || e.stage !== "gate" || n >= most
          || e.fixes.length === 0) throw e;
        c.log.add("gate", `make ${n} refused; making again with the `
          + `gate's ${e.fixes.length} fix(es)`);
        c.fixes = e.fixes;
        refused = e;
      }
    }
  } catch (e) {
    return stopped(c, spec, e, costSheet);
  }
}
