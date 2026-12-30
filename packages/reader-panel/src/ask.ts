// One call to a model session that has one tool. What comes back is
// checked against a zod shape; anything else is a failed answer.
import type {
  ModelSession, RunLimits,
} from "@payroll/marketing-runner";
import { keptAnswer } from "@payroll/marketing-runner/kept-answer";
import { z } from "zod";

export type Asked<T> = {
  value?: T; error?: string; seconds: number; costMicros: number;
};

export type Ask = {
  /** Whose piece is read. */
  client: string;
  session: ModelSession; model: string; limits: RunLimits;
  /** Pictures the reader may open with `view_picture` (by number). */
  pictures?: string[];
};

const VIEW_TOOL = { name: "view_picture",
  description: "Opens one picture, by its number from 1.",
  inputSchema: { type: "object", properties: { n: { type: "integer",
    minimum: 1 } }, required: ["n"] } };

function view(pics: string[] | undefined, input: unknown) {
  const n = (input as { n?: unknown } | null)?.n;
  const path = typeof n === "number" ? pics?.[n - 1] : undefined;
  if (!path) return { text: "No such picture.", images: [] };
  const type = /\.jpe?g$/i.test(path) ? "image/jpeg" : "image/png";
  return { text: `Picture ${n}.`, images: [{ path, mediaType: type }] };
}

export async function ask<S extends z.ZodType>(a: Ask, system: string,
  first: string, tool: string, shape: S): Promise<Asked<z.infer<S>>> {
  let submitted: unknown;
  const t0 = Date.now();
<<<<<<< HEAD
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), a.limits.maxSeconds * 1000);
||||||| merged common ancestors
  const ctl = new AbortController();
  const quiet = quietWatch(a.limits, () => ctl.abort());
=======
>>>>>>> origin/claude/w-fourth-join
  const done = (error: string, cost: number): Asked<z.infer<S>> => ({
    error, seconds: (Date.now() - t0) / 1000, costMicros: cost });
  const offered = [{ name: tool, description: "Submits the answer, once.",
    inputSchema: z.toJSONSchema(shape) as Record<string, unknown> },
  ...(a.pictures?.length ? [VIEW_TOOL] : [])];
  const pay = async () => {
    const end = await a.session.run({ system, first, model: a.model,
<<<<<<< HEAD
      limits: a.limits, native: [], signal: ctl.signal, emit: () => {},
      tools: offered,
||||||| merged common ancestors
      limits: a.limits, native: [], signal: ctl.signal,
      emit: () => quiet.heard(),
      tools: [{ name: tool, description: "Submits the answer, once.",
        inputSchema: z.toJSONSchema(shape) as Record<string, unknown> },
      ...(a.pictures?.length ? [VIEW_TOOL] : [])],
=======
      limits: a.limits, native: [], signal: new AbortController().signal,
      emit: () => {},
      tools: [{ name: tool, description: "Submits the answer, once.",
        inputSchema: z.toJSONSchema(shape) as Record<string, unknown> },
      ...(a.pictures?.length ? [VIEW_TOOL] : [])],
>>>>>>> origin/claude/w-fourth-join
      dispatch: async (name, input) => {
        if (name === "view_picture") return view(a.pictures, input);
        if (name !== tool || submitted !== undefined) {
          return { text: "Refused.", images: [] };
        }
        submitted = input;
        return { text: "Received.", images: [] };
      } });
    return { reason: end.reason, costMicros: end.costMicros,
      submitted: submitted ?? null };
  };
  // kept only where the one tool hands the answer in
  const once = offered.length > 1 ? pay() : keptAnswer(
    { client: a.client, seat: "panel", model: a.model, system, first,
        tools: offered }, pay,
    (x) => shape.safeParse(x.submitted).success);
  try {
    const end = await once.then((e) => e, (e: unknown) =>
      e instanceof Error ? e : new Error("threw"));
    const secs = (Date.now() - t0) / 1000;
    if (end instanceof Error) return done(end.message, 0);
    submitted = end.submitted ?? undefined;
    if (submitted === undefined) {
      return done(`no answer (${end.reason})`, end.costMicros);
    }
    const p = shape.safeParse(submitted);
    if (!p.success) {
      const why = p.error.issues.slice(0, 3)
        .map((i) => `${i.path.join(".")} ${i.message}`).join("; ");
      return done(`not the asked shape: ${why}`,
        end.costMicros);
    }
    return { value: p.data, seconds: secs, costMicros: end.costMicros };
  } finally {
<<<<<<< HEAD
    clearTimeout(timer);
||||||| merged common ancestors
    quiet.done();
=======
>>>>>>> origin/claude/w-fourth-join
  }
}
