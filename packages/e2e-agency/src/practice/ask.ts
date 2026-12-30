// One question to a model through one tool, with what it cost: the way
// the practice clients' writer, player and judges are called.
import { z } from "zod";
import type { ModelSession } from "@payroll/marketing-runner";

export type Spend = { calls: number; inputTokens: number;
  outputTokens: number; cachedTokens: number; costMicros: number;
  ms: number };

export const newSpend = (): Spend => ({ calls: 0, inputTokens: 0,
  outputTokens: 0, cachedTokens: 0, costMicros: 0, ms: 0 });

export function addSpend(into: Spend, more: Spend): Spend {
  for (const k of Object.keys(into) as (keyof Spend)[]) into[k] += more[k];
  return into;
}

export type Ask = <T>(q: { model: string; system: string; first: string;
  name: string; shape: z.ZodType<T>; spend: Spend }) => Promise<T>;

const SECONDS = 420;

export function modelAsk(session: ModelSession, tries = 3): Ask {
  return async ({ model, system, first, name, shape, spend }) => {
    let why = "";
    for (let n = 0; n < tries; n++) {
      let got: unknown;
      const t0 = Date.now();
      const end = await session.run({ system, first, model, native: [],
        limits: { maxTurns: 4, maxSeconds: SECONDS,
          maxCostMicros: 5_000_000 },
        signal: AbortSignal.timeout(SECONDS * 1000), emit: () => {},
        tools: [{ name, description: "Your answer. Call it once.",
          inputSchema: z.toJSONSchema(shape) as Record<string, unknown> }],
        dispatch: async (called, input) => {
          if (called === name) got ??= input;
          return { text: "Received.", images: [] };
        } });
      spend.calls += 1;
      spend.inputTokens += end.usage.inputTokens;
      spend.outputTokens += end.usage.outputTokens;
      spend.cachedTokens += end.usage.cachedTokens;
      spend.costMicros += end.costMicros;
      spend.ms += Date.now() - t0;
      const p = shape.safeParse(got);
      if (p.success) return p.data;
      why = `${end.reason} ${end.error ?? p.error.issues[0]?.message ?? ""}`;
    }
    throw new Error(`the answer to ${name} could not be read: ${why}`);
  };
}
