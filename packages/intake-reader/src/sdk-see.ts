// The real seam: the signed-in headless client, one turn, no tools,
// no settings, no memory, a clean environment, shown the pages as
// pictures or one-page PDFs and asked one strict question. The cost
// is capped by the client itself and the time by an abort signal.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  query, type SDKUserMessage,
} from "@anthropic-ai/claude-agent-sdk";
import { heardFrom } from "../../../tools/lib/seat-silence.mjs";
import { randomUUID } from "node:crypto";
import { asIntake, cleanEnv, knowledgeMessage, knowledgeSystem }
  from "@payroll/marketing-runner";
import { CACHE_ENV, claudeUnits, sdkSystem }
  from "../../../tools/lib/prompt-cache.mjs";
import { PIN_ENV, takenFrom }
  from "../../../tools/lib/claude-pair.mjs";
import { keptAnswer } from "@payroll/marketing-runner/kept-answer";
import { gatedCommand } from "../../../tools/lib/usage.mjs";
import type { See, SeeReply, SeeRequest } from "./types";
import { SONNET }
  from "../../../tools/lib/claude-pair.mjs";
import { heldStart }
  from "../../../tools/lib/no-live-model.mjs";

type Block = Record<string, unknown>;

function blocks(r: SeeRequest): Block[] {
  const out: Block[] = [{ type: "text", text: r.prompt }];
  for (const { label, part } of r.parts) {
    out.push({ type: "text", text: `[DATA: ${label}]` });
    if (!part) continue;
    const pdf = part.mediaType === "application/pdf";
    out.push({ type: pdf ? "document" : "image", source: {
      type: "base64", media_type: part.mediaType,
      data: Buffer.from(part.data).toString("base64") } });
  }
  return out;
}

async function* once(r: SeeRequest): AsyncGenerator<SDKUserMessage> {
  yield { type: "user", parent_tool_use_id: null,
    message: { role: "user", content: blocks(r) as never } };
}

/** The model that did the work: the one that cost the most. */
function mainModel(use: unknown, fallback: string): string {
  const u = (use ?? {}) as Record<string, { costUSD?: number }>;
  const top = Object.entries(u).sort((a, b) =>
    (b[1].costUSD ?? 0) - (a[1].costUSD ?? 0))[0];
  return top?.[0] ?? fallback;
}

/** The model that sees, over the signed-in client. */
export function sdkSee(model: string = SONNET, exe?: string): See {
  // through the knowledge door (LEDGER 4sk): the call names its job, step
  // and role with `withUsage`; its rules and brief go into the system
  // one turn, no tools: kept once the reader can read it
  return (r) => asIntake({ client: r.client, step: "intake-see",
    role: "client-onboarding" }, () => keptAnswer({ client: r.client,
    seat: "see", model,
    system: r.system, prompt: r.prompt, parts: r.parts },
  () => gatedCommand({ provider: "anthropic", model, query: r.prompt,
    estimateUsd: 0.15 }, async (k) => {
    const got = await seeOnce({ ...r,
      system: knowledgeSystem(r.system, k),
      prompt: knowledgeMessage(r.prompt, k) });
    return { costUsd: got.costMicros / 1_000_000,
      requestId: randomUUID(), ...got };
  }), r.takes));
  async function seeOnce(r: SeeRequest):
  Promise<SeeReply & { units: Record<string, number> }> {
    const home = mkdtempSync(path.join(tmpdir(), "reader-home-"));
    const abort = new AbortController();
    r.signal.addEventListener("abort", () => abort.abort());
    let text = ""; let cost = 0; let used = model;
    let units = claudeUnits({});
    try {
      const env = cleanEnv(process.env, { HOME: home,
        CLAUDE_CONFIG_DIR: home, ...CACHE_ENV, ...PIN_ENV });
      const q = query({ prompt: once(r), options: { model,
        systemPrompt: sdkSystem(r.system), tools: [], maxTurns: 1,
        permissionMode: "dontAsk", settingSources: [],
        persistSession: false, skills: [], agents: {}, cwd: home,
        abortController: abort,
        settings: { disableBundledSkills: true },
        env,
        ...(exe ? { pathToClaudeCodeExecutable: exe } : {}),
        ...heldStart(exe, env) } });
      for await (const m of heardFrom(q, abort)) {
        const x = m as Record<string, any>;
        if (x["type"] !== "result") continue;
        cost = Math.round(Number(x["total_cost_usd"] ?? 0) * 1_000_000);
        used = mainModel(x["modelUsage"], model);
        if (x["subtype"] !== "success") throw new Error(x["subtype"]);
        takenFrom(model, Object.keys(x["modelUsage"] ?? {}));
        text = String(x["result"] ?? "");
        units = claudeUnits(x["usage"]);
      }
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
    return { text, model: used, costMicros: cost, units };
  }
}
