// Every function the three allowed models have on fal, as a typed
// operation (LEDGER 4pa, 4pc): extend, edit, reference, first and last
// frame, audio references, layers, segment, dense perception, upsample,
// layered SVG, film to picture. `planFalOp` checks the input against
// the endpoint's schema and prices it, sending nothing; `runFalOp` sends
// it through the queue and returns every file made. The caller supplies
// the seconds of any input film, which fal bills (fal-cost.ts).
import { paidRefusal } from "../../../tools/lib/guide-gate.mjs";
import { premake, type Plan } from "../../../tools/lib/pre-make.mjs";
import { refuseEmirati, refuseYoung } from "./adults";
import { noPlan, refuse } from "./answer";
import { falSpec } from "./adapter-fal";
import {
  applyUploads, uploadRecords, type Upload, type UploadRecord,
} from "./fal-upload";
import { refuseCopied, promptsOf, type NoteCheck } from "./copy-guard";
import { falCost, type CostFacts } from "./fal-cost";
import { falEndpoint, falFunctions, validateFal } from "./fal-ops";
import { genModelOf } from "./gen-models";
import { resumeQueued, runQueued } from "./queue-film";
import { FAL_ENDPOINTS } from "./fal-ops";
import type { FalMuseInputs } from "./fal-types-muse";
import type { FalNb3Inputs } from "./fal-types-nb3";
import type { FalWanInputs } from "./fal-types-wan";
import type { FalFluxInputs } from "./fal-types-flux";
import type { FalMuseimageInputs } from "./fal-types-museimage";
import type { CallContext, Failure, PaidJob } from "./types";

/** Every endpoint of the allowed models with its typed input: each
 * field of fal's schema (generated: fal-types-*.ts). */
export type FalInputs = FalNb3Inputs & FalMuseInputs
  & FalWanInputs & FalFluxInputs & FalMuseimageInputs;

export type FalOp = { endpoint: string; model: string; fn: string;
  body: Record<string, unknown>; cost: number;
  /** Every file uploaded in the body, for the job record. */
  uploads: UploadRecord[] };

/** What a plan needs besides the input: the reference-note check
 * every prompt passes (LEDGER 4pk), the facts the price needs, and the
 * files uploaded into the body. */
export type PlanOptions = { check: NoteCheck; facts?: CostFacts;
  uploads?: readonly Upload[] };

/** Plans one operation of an allowed model, or says why not. */
export function planFalOp(model: string, fn: string,
  input: Record<string, unknown>, o: PlanOptions): FalOp | Failure {
  const { facts = {}, uploads = [] } = o;
  const id = genModelOf("picture", model) ?? genModelOf("video", model);
  if (!id) return refuse(`"${model}" is not an allowed model: only `
    + "a model of org/gen-models.json (LEDGER 4pa, 4zm)");
  const endpoint = falEndpoint(id, fn);
  if (!endpoint) return refuse(`${id} has no function "${fn}": it has ${
    falFunctions(id).join(", ")}`);
  const copied = refuseCopied(promptsOf(input), o.check);
  if (copied) return copied;
  const given = (input as { image_urls?: unknown[] }).image_urls;
  const young = refuseYoung(promptsOf(input),
    uploads.length > 0 || (Array.isArray(given) && given.length > 0));
  if (young) return young;
  const emirati = refuseEmirati(promptsOf(input));
  if (emirati) return emirati;
  const put = applyUploads(endpoint, input, uploads);
  if ("ok" in put) return put as Failure;
  const v = validateFal(endpoint, put);
  if (!v.ok) return refuse(v.message);
  const { resolution } = v.body as { resolution?: unknown };
  if (/^(4k|8k)$/i.test(String(resolution ?? ""))) return refuse(
    `4K is not made until the owner says so (4vz): ${id} ${fn}`);
  const cost = falCost(endpoint, v.body, facts);
  return typeof cost === "number" ? { endpoint, model: id, fn,
    body: v.body, cost, uploads: uploadRecords(uploads) } : refuse(cost);
}

/** The same as `planFalOp`, by endpoint, with the input typed field
 * for field from the schema: a field the endpoint lacks is a type
 * error as well as a refusal. */
export function planFalEndpoint<E extends keyof FalInputs & string>(
  endpoint: E, input: FalInputs[E], o: PlanOptions): FalOp | Failure {
  const ep = FAL_ENDPOINTS[endpoint];
  if (!ep) return refuse(`"${endpoint}" is not an endpoint of an allowed `
    + "model (LEDGER 4pa, 4pc)");
  return planFalOp(ep.model, ep.fn, input as Record<string, unknown>, o);
}

/** The pre-make gate's refusals as words, or null (4tp). */
function premakeRefusals(plan: Plan, config: unknown): string | null {
  const r = premake(plan, config === undefined ? {} : { config });
  return r.length ? r.map((x) => x.why).join("; ") : null;
}

const noun = (model: string) => genModelOf("picture", model) ? "picture"
  : "film";

/** Sends a planned operation; returns every file, in fal's order. */
export async function runFalOp(c: CallContext, op: FalOp):
Promise<{ ok: true; files: Uint8Array[]; id: string; cost: number;
  uploads: UploadRecord[];
  /** Call once the files are stored (see queue-film.ts). */
  stored?: () => void }
| Failure> {
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  const unrecorded = paidRefusal(op.model);
  if (unrecorded) return { ok: false, code: "render-refused",
    message: unrecorded };
  // the pre-make gate (LEDGER 4tp, 4tr): before any call, nothing spent
  const refused = premakeRefusals({ kind: noun(op.model) === "picture"
    ? "pictures" : "video", madeBy: "gateway", inputs: [],
  prompt: String((op.body as { prompt?: string }).prompt ?? ""),
  checklist: (c as { checklist?: string[] }).checklist },
  (c as { premake?: unknown }).premake);
  if (refused) return { ok: false, code: "render-refused",
    message: refused };
  const got = await runQueued(c, falSpec(op.endpoint, op.body,
    noun(op.model)), "fal");
  if (!got.ok) return got;
  return { ok: true, files: [got.got.bytes, ...(got.got.more ?? [])],
    id: got.got.id, cost: op.cost, uploads: op.uploads,
    ...(got.got.stored ? { stored: got.got.stored } : {}) };
}

/** Looks up a picture or film already paid for, by the job it was
 * accepted as: status, result and file reads only. */
export async function resumeFalJob(c: CallContext,
  o: { endpoint: string; job: PaidJob }):
Promise<{ ok: true; files: Uint8Array[]; id: string } | Failure> {
  const ep = FAL_ENDPOINTS[o.endpoint];
  if (!ep) return refuse(`"${o.endpoint}" is not an endpoint of an allowed `
    + "model (LEDGER 4pa, 4pc)");
  const got = await resumeQueued(c, falSpec(o.endpoint, {}, noun(ep.model)),
    "fal", o.job);
  if (!got.ok) return got;
  return { ok: true, files: [got.got.bytes, ...(got.got.more ?? [])],
    id: got.got.id };
}
