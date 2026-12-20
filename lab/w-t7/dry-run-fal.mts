// The same dry run for runFalOp (typed path), outside any test run.
//   node --import tsx lab/w-t7/dry-run-fal.mts
import { planFalOp, runFalOp } from "../../packages/media-gen/src";

let seen = 0;
const http = async () => { seen++; return { status: 200, headers: {},
  body: new Uint8Array() }; };
const op: any = planFalOp("nano_banana_3", "generate", { prompt:
  "a ceramic vase" }, { check: { notes: [], sections: [] } } as any);
const out: any = await runFalOp({ client: "demo", key: "id:secret", http,
  timeoutMs: 1000, filmDelivery: "inline", sleep: async () => {},
  ceilings: {}, references: [] } as any, op);
console.log(`6 runFalOp: ok=${out.ok} code=${out.code} ${String(
  out.message).slice(0, 110)}`);
console.log(`provider requests seen: ${seen}`);
