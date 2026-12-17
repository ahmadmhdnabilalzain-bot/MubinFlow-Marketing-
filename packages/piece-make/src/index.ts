// piece-make: one PieceSpec to a finished, gated file. Every outside
// service sits behind a seam; the recorded forms make the tests.
import type { PieceCost, PieceSpec } from "@payroll/marketing-spec-cost";
import { makeReel } from "./reel";
import { context, stopped, Stop, type Ctx } from "./run";
import { makeStills } from "./stills";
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
export { liveTakes } from "./live-takes";

/** Makes the piece the sheet was costed for. Never throws: a stop is a
 * result with its stage, its reason and what to fix. */
export async function makePiece(spec: PieceSpec, costSheet: PieceCost,
  refs: Refs, seams: Seams): Promise<PieceResult> {
  let c: Ctx | null = null;
  try {
    c = context(spec, costSheet, refs, seams);
    if (spec.kind === "reel") return await makeReel(c);
    if (spec.kind === "carousel" || spec.kind === "picture"
      || spec.kind === "story") {
      return await makeStills(c);
    }
    throw new Stop("plan", `a ${spec.kind} piece is not made here`);
  } catch (e) {
    return stopped(c, spec, e, costSheet);
  }
}
