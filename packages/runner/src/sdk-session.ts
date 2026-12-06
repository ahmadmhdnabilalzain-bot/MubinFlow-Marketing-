// The real model session: the vendor's own client (Claude Agent SDK),
// given no default prompt, no settings, no memory, no plugins and no
// built-in tool except the web tools the agent's file enables. Every
// other tool is an in-process one that calls `dispatch`.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  createSdkMcpServer, query, tool, type Options,
} from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import type {
  ModelSession, RunUsage, SessionEnd, SessionRequest, ToolReply,
} from "./types";

const SERVER = "agent";
const NATIVE = { web_search: "WebSearch", web_fetch: "WebFetch" } as const;

/** The input schema of a tool as a zod shape, property by property. */
function shapeOf(schema: Record<string, unknown>): z.ZodRawShape {
  const props = (schema["properties"] ?? {}) as Record<string, unknown>;
  const need = new Set((schema["required"] ?? []) as string[]);
  return Object.fromEntries(Object.entries(props).map(([k, v]) => {
    const z1 = z.fromJSONSchema(v as never) as z.ZodType;
    return [k, need.has(k) ? z1 : z1.optional()];
  }));
}

function content(r: ToolReply) {
  const out: ({ type: "text"; text: string } | { type: "image";
    data: string; mimeType: string })[] = [{ type: "text", text: r.text }];
  for (const i of r.images) {
    try {
      out.push({ type: "image", mimeType: i.mediaType,
        data: readFileSync(i.path).toString("base64") });
    } catch { /* the record keeps the path; the model gets the text */ }
  }
  return out;
}

function usageOf(u: Record<string, number> | undefined): RunUsage {
  return { inputTokens: u?.["input_tokens"] ?? 0,
    outputTokens: u?.["output_tokens"] ?? 0,
    cachedTokens: u?.["cache_read_input_tokens"] ?? 0 };
}

function options(r: SessionRequest): Options {
  const server = createSdkMcpServer({ name: SERVER,
    tools: r.tools.map((t) => tool(t.name, t.description,
      shapeOf(t.inputSchema), async (input) => {
        const reply = await r.dispatch(t.name, input);
        return { content: content(reply) };
      })) });
  const ctl = new AbortController();
  r.signal.addEventListener("abort", () => ctl.abort());
  const nat = r.native.map((n) => NATIVE[n]);
  return { model: r.model, systemPrompt: r.system, cwd: mkdtempSync(
    path.join(tmpdir(), "runner-")), tools: nat,
  mcpServers: { [SERVER]: server }, strictMcpConfig: true,
  allowedTools: [...nat, ...r.tools.map((t) => `mcp__${SERVER}__${t.name}`)],
  permissionMode: "dontAsk", settingSources: [], persistSession: false,
  maxTurns: r.limits.maxTurns,
  maxBudgetUsd: r.limits.maxCostMicros / 1e6, abortController: ctl };
}

/** A model session over the Claude Agent SDK. */
export function sdkSession(exe?: string): ModelSession {
  return { async run(r: SessionRequest): Promise<SessionEnd> {
    let turns = 0;
    const names = new Map<string, "web_search" | "web_fetch">();
    const open = new Map<string, unknown>();
    let end: SessionEnd = { reason: "error", turns: 0, costMicros: 0,
      usage: usageOf(undefined), error: "no result" };
    const q = query({ prompt: r.first, options: {
      ...options(r), ...(exe ? { pathToClaudeCodeExecutable: exe } : {}) } });
    try {
      for await (const m of q) {
        const msg = m as Record<string, any>;
        if (msg["type"] === "assistant") {
          turns += 1;
          for (const b of msg["message"].content as any[]) {
            if (b.type === "text" && b.text) {
              r.emit({ kind: "message", text: b.text });
            } else if (b.type === "tool_use") {
              const n = Object.entries(NATIVE).find(([, v]) =>
                v === b.name)?.[0] as "web_search" | "web_fetch" | undefined;
              if (n) { names.set(b.id, n); open.set(b.id, b.input); }
            }
          }
          r.emit({ kind: "turn", turns, costMicros: 0,
            usage: usageOf(undefined) });
        } else if (msg["type"] === "user") {
          const parts = msg["message"]?.content;
          for (const b of Array.isArray(parts) ? parts : []) {
            const n = names.get(b.tool_use_id);
            if (b.type === "tool_result" && n) {
              r.emit({ kind: "native", name: n, input: open.get(
                b.tool_use_id), answer: JSON.stringify(b.content)
                .slice(0, 20_000) });
            }
          }
        } else if (msg["type"] === "result") {
          const cost = Math.round((msg["total_cost_usd"] ?? 0) * 1e6);
          const sub = msg["subtype"] as string;
          end = { turns: msg["num_turns"] ?? turns, costMicros: cost,
            usage: usageOf(msg["usage"]),
            reason: sub === "success" ? "finished"
              : sub === "error_max_turns" ? "max-turns"
                : sub === "error_max_budget_usd" ? "max-cost" : "error",
            ...(sub === "success" ? {} : { error: sub }) };
        }
      }
    } catch (e) {
      if (r.signal.aborted) end = { ...end, reason: "aborted" };
      else end = { ...end, reason: "error",
        error: e instanceof Error ? e.message : "failed" };
    }
    return end;
  } };
}
