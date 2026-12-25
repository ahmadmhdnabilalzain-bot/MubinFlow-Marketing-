// One answer of a separate model through one tool: the rehearsal client
// and the inventor of clients. It sees none of the agency's rules.
import { z } from "zod";
import type { ModelSession } from "../../packages/runner/src";

const SIDE = process.env["SIDE_MODEL"] ?? "claude-sonnet-5-6";

export async function askSide<T>(session: ModelSession, system: string,
  first: string, shape: z.ZodType<T>, model = SIDE, tries = 3):
Promise<T> {
  let got: unknown;
  const only = `${system}\n\nAnswer only by calling the \`answer\` tool: `
    + "plain text is thrown away.";
  const end = await session.run({ system: only, first, model, tools: [{
    name: "answer", description: "Your answer, once.",
    inputSchema: z.toJSONSchema(shape) as Record<string, unknown> }],
  native: [], limits: { maxTurns: 4, maxSeconds: 240,
    maxCostMicros: 2_000_000 }, signal: new AbortController().signal,
  emit: () => {}, dispatch: async (n, i) => {
    if (n === "answer" && got === undefined) got = i;
    return { text: "Received.", images: [] };
  } });
  const p = shape.safeParse(got);
  if (p.success) return p.data;
  if (tries <= 0) throw new Error(`side: ${end.reason} ${end.error ?? ""}`);
  return askSide(session, system, first, shape, model, tries - 1);
}
