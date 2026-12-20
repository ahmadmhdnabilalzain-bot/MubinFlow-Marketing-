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
import { cleanEnv } from "@payroll/marketing-runner";
import { gatedCommand } from "../../../tools/lib/usage.mjs";
import type { See, SeeRequest } from "./types";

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
export function sdkSee(model = "claude-sonnet-5-5", exe?: string): See {
  // through the knowledge door (LEDGER 4sk, 4su): packs, rules and the
  // signed brief go into the call, and the usage gateway meters it
  return async (r) => {
    let end!: Awaited<ReturnType<See>>;
    await gatedCommand({ provider: "anthropic", model,
      estimateUsd: 0.08 }, async (k: { text: string }) => {
      end = await seeOnce({ ...r, system: `${r.system}\n\n${k.text}` },
        model, exe);
      return { costUsd: end.costMicros / 1e6, units: {} };
    });
    return end;
  };
}

async function seeOnce(r: SeeRequest, model: string, exe?: string):
Promise<{ text: string; model: string; costMicros: number }> {
  {
    const home = mkdtempSync(path.join(tmpdir(), "reader-home-"));
    const abort = new AbortController();
    r.signal.addEventListener("abort", () => abort.abort());
    let text = ""; let cost = 0; let used = model;
    try {
      const q = query({ prompt: once(r), options: { model,
        systemPrompt: r.system, tools: [], maxTurns: 1,
        permissionMode: "dontAsk", settingSources: [],
        persistSession: false, skills: [], agents: {}, cwd: home,
        maxBudgetUsd: r.maxCostMicros / 1_000_000,
        abortController: abort,
        settings: { disableBundledSkills: true },
        env: cleanEnv(process.env, { HOME: home,
          CLAUDE_CONFIG_DIR: home }),
        ...(exe ? { pathToClaudeCodeExecutable: exe } : {}) } });
      for await (const m of q) {
        const x = m as Record<string, any>;
        if (x["type"] !== "result") continue;
        cost = Math.round(Number(x["total_cost_usd"] ?? 0) * 1_000_000);
        used = mainModel(x["modelUsage"], model);
        if (x["subtype"] !== "success") throw new Error(x["subtype"]);
        text = String(x["result"] ?? "");
      }
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
    return { text, model: used, costMicros: cost };
  }
}
