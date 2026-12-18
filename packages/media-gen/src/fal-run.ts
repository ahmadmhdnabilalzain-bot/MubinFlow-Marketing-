// Every function the three allowed models have on fal, as a typed
// operation (LEDGER 4pa, 4pc): extend, edit, reference, first and last
// frame, audio references, layers, segment, dense perception, upsample,
// layered SVG, film to picture. `planFalOp` checks the input against
// the endpoint's schema and prices it, sending nothing; `runFalOp` sends
// it through the queue and returns every file made. The caller supplies
// the seconds of any input film, which fal bills (fal-cost.ts).
import { refuse } from "./answer";
import { falSpec } from "./adapter-fal";
import { falCost, type CostFacts } from "./fal-cost";
import { falEndpoint, falFunctions, validateFal } from "./fal-ops";
import { genModelOf } from "./gen-models";
import { runQueued } from "./queue-film";
import type { CallContext, Failure } from "./types";

export type FalOp = { endpoint: string; model: string; fn: string;
  body: Record<string, unknown>; cost: number };

/** Plans one operation of an allowed model, or says why not. */
export function planFalOp(model: string, fn: string,
  input: Record<string, unknown>, facts: CostFacts = {}): FalOp | Failure {
  const id = genModelOf("picture", model) ?? genModelOf("video", model);
  if (!id) return refuse(`"${model}" is not an allowed model: only `
    + "nano_banana_3, muse_video_2_0 and happy_wan (LEDGER 4pa, 4pc)");
  const endpoint = falEndpoint(id, fn);
  if (!endpoint) return refuse(`${id} has no function "${fn}": it has ${
    falFunctions(id).join(", ")}`);
  const v = validateFal(endpoint, input);
  if (!v.ok) return refuse(v.message);
  const cost = falCost(endpoint, v.body, facts);
  return typeof cost === "number" ? { endpoint, model: id, fn,
    body: v.body, cost } : refuse(cost);
}

const noun = (model: string) => model === "nano_banana_3" ? "picture"
  : "film";

/** Sends a planned operation; returns every file, in fal's order. */
export async function runFalOp(c: CallContext, op: FalOp):
Promise<{ ok: true; files: Uint8Array[]; id: string; cost: number }
| Failure> {
  const got = await runQueued(c, falSpec(op.endpoint, op.body,
    noun(op.model)), "fal");
  if (!got.ok) return got;
  return { ok: true, files: [got.got.bytes, ...(got.got.more ?? [])],
    id: got.got.id, cost: op.cost };
}
