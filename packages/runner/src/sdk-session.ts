// The real model session: the vendor's own client (Claude Agent SDK),
// given no default prompt, no settings, no memory, no plugins and no
// built-in tool except the web tools the agent's file enables. Every
// other tool is an in-process one that calls `dispatch`.
import { marketingModelNow } from "@payroll/contract/ruling";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  query, type Options, type SDKUserMessage,
} from "@anthropic-ai/claude-agent-sdk";
import { heardFrom, isSilence }
  from "../../../tools/lib/seat-silence.mjs";
import { onStop, turnBeat } from "../../../tools/lib/turn-stop.mjs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  CallToolRequestSchema, ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { CACHE_ENV, sdkSystem } from "../../../tools/lib/prompt-cache.mjs";
import { PIN_ENV, pinned }
  from "../../../tools/lib/claude-pair.mjs";
import { cleanEnv } from "./env";
import { heldStart }
  from "../../../tools/lib/no-live-model.mjs";
import type {
  ModelSession, RunUsage, SessionEnd, SessionRequest, ToolReply,
} from "./types";
import { costOf, priceOf } from "./budget";
import { quietWatch, toolGuard } from "./quiet";

const SERVER = "agent";
const NATIVE = { web_search: "WebSearch", web_fetch: "WebFetch" } as const;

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

/** The first message: text alone, or text and the pictures the seat
 * must see (image blocks after the text, so the system text is kept
 * stable for the cache). A picture that cannot be read fails the run. */
export function promptOf(r: SessionRequest):
  string | AsyncIterable<SDKUserMessage> {
  if (!r.firstImages?.length) return r.first;
  const blocks: Msg[] = [{ type: "text", text: r.first }];
  for (const i of r.firstImages) {
    blocks.push({ type: "text", text: `[${path.basename(i.path)}]` },
      { type: "image", source: { type: "base64", media_type: i.mediaType,
        data: readFileSync(i.path).toString("base64") } });
  }
  const msg = { type: "user", parent_tool_use_id: null,
    session_id: "", message: { role: "user", content: blocks } } as
    unknown as SDKUserMessage;
  return (async function* () { yield msg; })();
}

function usageOf(u: Record<string, number> | undefined): RunUsage {
  return { inputTokens: u?.["input_tokens"] ?? 0,
    outputTokens: u?.["output_tokens"] ?? 0,
    cachedTokens: u?.["cache_read_input_tokens"] ?? 0,
    cacheWriteTokens: u?.["cache_creation_input_tokens"] ?? 0 };
}

/** An in-process tool server that shows the model each tool's JSON
 * schema exactly as the agent's file gives it and checks nothing
 * itself: every call, valid or not, reaches `dispatch` and the host,
 * so every call is recorded and the host alone judges its shape. */
function toolServer(r: SessionRequest, seen: string[]): McpServer {
  const mcp = new McpServer({ name: SERVER, version: "1.0.0" });
  mcp.server.registerCapabilities({ tools: {} });
  mcp.server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: r.tools.map((t) => ({ name: t.name,
      description: t.description,
      inputSchema: { type: "object" as const, ...t.inputSchema } })) }));
  mcp.server.setRequestHandler(CallToolRequestSchema, async (req) => {
    seen.push(keyOf(req.params.name, req.params.arguments));
    const reply = await r.dispatch(req.params.name, req.params.arguments);
    return { content: content(reply) };
  });
  return mcp;
}

/** A call's identity, with keys in order, to match a call the model
 * made with the call the server received. */
export function keyOf(name: string, input: unknown): string {
  const sort = (v: unknown): unknown => Array.isArray(v) ? v.map(sort)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .sort(([a], [b]) => a < b ? -1 : 1).map(([k, x]) => [k, sort(x)]))
      : v;
  return `${name}\u0000${JSON.stringify(sort(input ?? {}))}`;
}

function options(r: SessionRequest, seen: string[],
  cwd: string): Options {
  const server = { type: "sdk" as const, name: SERVER,
    instance: toolServer(r, seen) };
  const ctl = new AbortController();
  r.signal.addEventListener("abort", () => ctl.abort());
  // a chat turn given up on ends the model's process too (5bz)
  onStop(() => ctl.abort());
  const nat = r.native.map((n) => NATIVE[n]);
<<<<<<< HEAD
  return { model: marketingModelNow(r.model), systemPrompt: sdkSystem(
    r.system), cwd: mkdtempSync(
    path.join(tmpdir(), "runner-")), tools: nat,
||||||| merged common ancestors
  return { model: r.model, systemPrompt: sdkSystem(r.system), cwd: mkdtempSync(
    path.join(tmpdir(), "runner-")), tools: nat,
=======
  return { model: r.model, systemPrompt: sdkSystem(r.system), cwd,
  tools: nat,
>>>>>>> origin/claude/w-fourth-join
  mcpServers: { [SERVER]: server }, strictMcpConfig: true,
  allowedTools: [...nat, ...r.tools.map((t) => `mcp__${SERVER}__${t.name}`)],
  // kept in the run's own temporary home, so a silent call can be taken
  // up from the turns already paid; removed with the home
  permissionMode: "dontAsk", settingSources: [], persistSession: true,
  skills: [], agents: {}, settings: { disableBundledSkills: true },
  maxTurns: r.limits.maxTurns,
  // no money limit on a Claude run (LEDGER 4ui)
  abortController: ctl };
}

type Msg = Record<string, any>;
type Native = "web_search" | "web_fetch";

/** Follows the SDK's messages: what the model said, which calls it
 * made and which of them never reached the tool server. */
export class Follow {
  turns = 0;
  // the usage of each model message, once, by its id (one message can
  // reach us as several blocks)
  private paid = new Map<string, RunUsage>();
  end: SessionEnd = { reason: "error", turns: 0, costMicros: 0,
    usage: usageOf(undefined), error: "no result" };
  private native = new Map<string, { n: Native; input: unknown }>();
  private mine = new Map<string, { name: string; input: unknown }>();

  constructor(private r: SessionRequest, private seen: string[]) {}

  assistant(msg: Msg): void {
    this.turns += 1;
    for (const b of msg["message"].content as Msg[]) {
      if (b["type"] === "text" && b["text"]) {
        this.r.emit({ kind: "message", text: b["text"] });
      } else if (b["type"] === "tool_use") this.call(b);
    }
    this.r.emit({ kind: "turn", turns: this.turns, costMicros: 0,
      usage: this.paidSoFar(msg) });
  }

  /** The usage of every distinct model message so far; input counts
   * what was written to the cache too. */
  private paidSoFar(msg: Msg): RunUsage {
    const id = String(msg["message"]?.id ?? `n${this.turns}`);
    const u = msg["message"]?.usage as Record<string, number> | undefined;
    this.paid.set(id, { ...usageOf(u), inputTokens:
      (u?.["input_tokens"] ?? 0) + (u?.["cache_creation_input_tokens"] ?? 0) });
    return this.total();
  }

  total(): RunUsage {
    const all = [...this.paid.values()];
    const sum = (k: keyof RunUsage) => all.reduce((a, x) => a + (x[k] ?? 0), 0);
    return { inputTokens: sum("inputTokens"),
      outputTokens: sum("outputTokens"), cachedTokens: sum("cachedTokens"),
      cacheWriteTokens: sum("cacheWriteTokens") };
  }

  private call(b: Msg): void {
    const n = Object.entries(NATIVE).find(([, v]) => v === b["name"])?.[0];
    if (n) this.native.set(b["id"], { n: n as Native, input: b["input"] });
    const pre = `mcp__${SERVER}__`;
    if (String(b["name"]).startsWith(pre)) {
      this.mine.set(b["id"], { name: String(b["name"]).slice(pre.length),
        input: b["input"] });
    }
  }

  user(msg: Msg): void {
    const parts = msg["message"]?.content;
    for (const b of Array.isArray(parts) ? parts as Msg[] : []) {
      if (b["type"] !== "tool_result") continue;
      const id = b["tool_use_id"];
      const m = this.mine.get(id);
      if (m) this.reached(m, b["content"]);
      const n = this.native.get(id);
      if (n) this.r.emit({ kind: "native", name: n.n, input: n.input,
        answer: JSON.stringify(b["content"]) });
    }
  }

  private reached(m: { name: string; input: unknown }, c: unknown): void {
    const at = this.seen.indexOf(keyOf(m.name, m.input));
    if (at >= 0) this.seen.splice(at, 1);
    else this.r.emit({ kind: "unreached", name: m.name, input: m.input,
      answer: JSON.stringify(c) });
  }

  /** What the client says it started with: the evidence that no
   * other tool, skill, plugin or server was there. */
  init(msg: Msg): void {
    const keep = ["tools", "mcp_servers", "skills", "plugins", "agents",
      "slash_commands", "model", "permissionMode", "apiKeySource"];
    this.r.emit({ kind: "init", text: `session started with ${JSON
      .stringify(Object.fromEntries(keep.map((k) => [k, msg[k]])))}` });
  }

  result(msg: Msg): void {
    const sub = msg["subtype"] as string;
    const reason = sub === "success" ? "finished"
      : sub === "error_max_turns" ? "max-turns"
        : "error";
    this.end = { reason, turns: msg["num_turns"] ?? this.turns,
      costMicros: Math.round((msg["total_cost_usd"] ?? 0) * 1e6),
      usage: usageOf(msg["usage"]),
      cacheWriteTokens: msg["usage"]?.["cache_creation_input_tokens"] ?? 0,
      ...(sub === "success" ? {} : { error: sub }) };
  }
}

/** What a session taken up again is told. */
const GO_ON = "The connection went silent. Go on from where you were; "
  + "do not repeat a tool call that was already answered.";

/** One connection to the model, read to its end. "silent": it gave no
 * sign of life and was given up; `kept.id` names the turns to take up. */
async function connect(r: SessionRequest, f: Follow, seen: string[],
  kept: { id?: string; cwd: string }, env: Record<string, string>,
  exe?: string): Promise<"done" | "silent"> {
  const ctl = new AbortController();
  let silent = false;
  const quiet = quietWatch(r.limits, () => { silent = true; ctl.abort(); });
  // our own tool's work is not the model's silence
  const mine = { ...r, signal: AbortSignal.any([r.signal, ctl.signal]),
    dispatch: (n: string, i: unknown) =>
      quiet.during(() => r.dispatch(n, i)) };
  const again = kept.id !== undefined && f.turns > 0;
  const q = query({ prompt: again ? GO_ON : promptOf(r), options: {
    ...options(mine, seen, kept.cwd), env,
    ...(again ? { resume: kept.id } : {}),
    ...(exe ? { pathToClaudeCodeExecutable: exe } : {}),
    ...heldStart(exe, env) } });
  const beat = turnBeat();
  try {
    for await (const m of q) {
      beat();
      quiet.heard();
      const t = (m as Msg)["type"];
      if (t === "assistant") {
        r.started?.();
        f.assistant(m as Msg);
      } else if (t === "user") f.user(m as Msg);
      else if (t === "result") f.result(m as Msg);
      else if (t === "system" && (m as Msg)["subtype"] === "init") {
        kept.id = (m as Msg)["session_id"] ?? kept.id;
        f.init(m as Msg);
      }
    }
  } catch (e) {
    if (!silent) {
      f.end = { ...f.end, reason: r.signal.aborted ? "aborted" : "error",
        error: e instanceof Error ? e.message : "failed" };
    }
  } finally { quiet.done(); }
  return silent && !r.signal.aborted ? "silent" : "done";
}

/** A model session over the Claude Agent SDK. A silent call is asked
 * again from the turns already kept, never from the start. */
export function sdkSession(exe?: string,
  extraEnv: Record<string, string> = {}): ModelSession {
  return { async run(r: SessionRequest): Promise<SessionEnd> {
    pinned(r.model);
    const seen: string[] = [];
    const f = new Follow(r, seen);
    const home = mkdtempSync(path.join(tmpdir(), "runner-home-"));
    const env = cleanEnv(process.env, { HOME: home,
      CLAUDE_CONFIG_DIR: home, ...CACHE_ENV, ...extraEnv,
<<<<<<< HEAD
      ...PIN_ENV });
    const o = options(r, seen);
    const q = query({ prompt: promptOf(r), options: {
      ...o, env,
      ...(exe ? { pathToClaudeCodeExecutable: exe } : {}),
      ...heldStart(exe, env) } });
    const beat = turnBeat();
    try {
      for await (const m of heardFrom(q, o.abortController!)) {
        beat();
        const t = (m as Msg)["type"];
        if (t === "assistant") {
          r.started?.();
          f.assistant(m as Msg);
        }
        else if (t === "user") f.user(m as Msg);
        else if (t === "result") f.result(m as Msg);
        else if (t === "system" && (m as Msg)["subtype"] === "init") {
          f.init(m as Msg);
        }
      }
    } catch (e) {
      f.end = { ...f.end, reason: r.signal.aborted ? "aborted" : "error",
        error: e instanceof Error ? e.message : "failed",
        ...(isSilence(e) ? { silent: true as const } : {}) };
||||||| merged common ancestors
      ...PIN_ENV });
    const o = options(r, seen);
    const q = query({ prompt: promptOf(r), options: {
      ...o, env,
      ...(exe ? { pathToClaudeCodeExecutable: exe } : {}),
      ...heldStart(exe, env) } });
    const beat = turnBeat();
    try {
      for await (const m of q) {
        beat();
        const t = (m as Msg)["type"];
        if (t === "assistant") {
          r.started?.();
          f.assistant(m as Msg);
        }
        else if (t === "user") f.user(m as Msg);
        else if (t === "result") f.result(m as Msg);
        else if (t === "system" && (m as Msg)["subtype"] === "init") {
          f.init(m as Msg);
        }
      }
    } catch (e) {
      f.end = { ...f.end, reason: r.signal.aborted ? "aborted" : "error",
        error: e instanceof Error ? e.message : "failed" };
=======
      ...PIN_ENV }) as Record<string, string>;
    const kept = { cwd: mkdtempSync(path.join(tmpdir(), "runner-")) };
    // one guard for every connection: a resumed one finds the calls
    const own = { ...r, dispatch: toolGuard(r.dispatch, r.limits) };
    let again = false;
    while (await connect(own, f, seen, kept, env, exe) === "silent") {
      again = true;
      r.emit({ kind: "waiting" });
>>>>>>> origin/claude/w-fourth-join
    }
    for (const d of [home, kept.cwd]) {
      rmSync(d, { recursive: true, force: true });
    }
    // every connection's turns count, not only the last one's
    if (!again) return f.end;
    // the money too: priced from the turns kept (unverified live)
    const usage = f.total();
    return { ...f.end, turns: f.turns, usage,
      cacheWriteTokens: usage.cacheWriteTokens ?? 0,
      costMicros: costOf(priceOf(r.model), usage) };
  } };
}
