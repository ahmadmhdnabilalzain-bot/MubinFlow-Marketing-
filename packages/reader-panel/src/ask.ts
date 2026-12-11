// One call to a model session that has one tool. What comes back is
// checked against a zod shape; anything else is a failed answer.
import type {
  ModelSession, RunLimits,
} from "@payroll/marketing-runner";
import { z } from "zod";

export type Asked<T> = {
  value?: T; error?: string; seconds: number; costMicros: number;
};

export type Ask = {
  session: ModelSession; model: string; limits: RunLimits;
};

export async function ask<S extends z.ZodType>(a: Ask, system: string,
  first: string, tool: string, shape: S): Promise<Asked<z.infer<S>>> {
  let submitted: unknown;
  const t0 = Date.now();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), a.limits.maxSeconds * 1000);
  const done = (error: string, cost: number): Asked<z.infer<S>> => ({
    error, seconds: (Date.now() - t0) / 1000, costMicros: cost });
  try {
    const end = await a.session.run({ system, first, model: a.model,
      limits: a.limits, native: [], signal: ctl.signal, emit: () => {},
      tools: [{ name: tool, description: "Submits the answer, once.",
        inputSchema: z.toJSONSchema(shape) as Record<string, unknown> }],
      dispatch: async (name, input) => {
        if (name !== tool || submitted !== undefined) {
          return { text: "Refused.", images: [] };
        }
        submitted = input;
        return { text: "Received.", images: [] };
      } }).then((e) => e, (e: unknown) =>
      e instanceof Error ? e : new Error("threw"));
    const secs = (Date.now() - t0) / 1000;
    if (end instanceof Error) return done(end.message, 0);
    if (submitted === undefined) {
      return done(`no answer (${end.reason})`, end.costMicros);
    }
    const p = shape.safeParse(submitted);
    if (!p.success) {
      const why = p.error.issues.slice(0, 3)
        .map((i) => `${i.path.join(".")} ${i.message}`).join("; ");
      return done(`not the asked shape: ${why.slice(0, 200)}`,
        end.costMicros);
    }
    return { value: p.data, seconds: secs, costMicros: end.costMicros };
  } finally {
    clearTimeout(timer);
  }
}
