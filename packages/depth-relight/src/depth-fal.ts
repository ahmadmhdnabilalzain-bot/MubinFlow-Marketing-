// The real depth model: nano_banana_3's dense-perception function,
// task metric_depth, planned and priced through our own fal planner
// (planFalOp) and sent through the sender the caller gives (runFalOp).
import { planFalOp, type FalOp } from "@payroll/marketing-media-gen";
import type { DepthModel } from "./depth";
import type { DepthMap, Failure } from "./types";

export type Sent = { ok: true; files: Uint8Array[]; id: string;
  cost: number; uploads: unknown[] } | Failure;
export type DepthPlan = { imageUrl: string; resolution?: "1K" | "2K" };

const NONE = { notes: [], sections: ["look"] } as const;

/** Plans the call, sending nothing; cost is in USD millionths. */
export function planDepthOp(p: DepthPlan): FalOp | Failure {
  if (!p.imageUrl) return { ok: false, code: "invalid-input",
    message: "the depth call needs the photo as a url or data uri" };
  const op = planFalOp("nano_banana_3", "dense-perception", {
    task: "metric_depth", image_url: p.imageUrl,
    resolution: p.resolution ?? "1K", thinking_level: "minimal" },
  { check: NONE, facts: {} as never });
  return op as FalOp | Failure;
}

export type FalDepthOptions = DepthPlan & {
  send: (op: FalOp) => Promise<Sent>;
  /** Turns fal's picture file into numbers; 1 must mean near. */
  decode: (bytes: Uint8Array) => Promise<DepthMap>;
};

/** A depth model that makes the one fal call when it is run. */
export function falDepthModel(o: FalDepthOptions): DepthModel {
  return { id: "nano_banana_3:metric_depth", standIn: false,
    async run() {
      const op = planDepthOp(o);
      if ("ok" in op) throw new Error(op.message);
      const got = await o.send(op);
      if (!got.ok) throw new Error(got.message);
      const first = got.files[0];
      if (!first) throw new Error("fal returned no file");
      return o.decode(first);
    } };
}
