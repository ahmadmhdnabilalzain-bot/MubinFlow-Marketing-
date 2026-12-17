// A model session over Gemini, through the owner's Google relay (the
// relay holds the key; none is read or sent here). The same contract
// as `sdkSession`: the request's system prompt, its step's tools as
// function declarations, every call through `dispatch`, pictures in a
// tool's reply sent back as inline parts, the limits honoured, the
// events emitted, and each call metered under the run's job by the
// usage gateway (a call past the job's cap is refused before it is
// sent). The system prompt, the tool list and the first message are
// the same bytes every turn, so Gemini's implicit cache reads them.
import { readFileSync } from "node:fs";
import { gatedHttp } from "../../../tools/lib/usage.mjs";
import { PAID_HOSTS } from "../../../tools/lib/usage-meter.mjs";
import { GOOGLE_USAGE_PRICES } from
  "../../media-gen/src/prices-google-text";
import limits from "../../../org/gemini-limits.json" with { type: "json" };
import { geminiRelay, viaRelay } from "../../media-gen/src/relay";
import { geminiSchema } from "./gemini-schema";
import type {
  ModelSession, RunUsage, SessionEnd, SessionRequest, SessionTool,
  ToolReply,
} from "./types";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const AGENT = "mubinflow-marketing-runner/1";
const NATIVE = { web_search: { google_search: {} },
  web_fetch: { url_context: {} } } as const;

type Part = Record<string, unknown>;
type Content = { role: "user" | "model"; parts: Part[] };
export type GeminiHttpRequest = { method: "POST"; url: string;
  headers: Record<string, string>; body: string };
export type GeminiHttp = (r: GeminiHttpRequest) => Promise<{
  status: number; headers: Record<string, string>; body: Uint8Array }>;
export type GeminiSessionConfig = { http?: GeminiHttp; relay?: string };

/** The tool block of a request: the step's tools, then the web tools
 * the agent's file enables. The same bytes on every turn. */
export function geminiTools(tools: SessionTool[],
  native: SessionRequest["native"]): object[] {
  const out: object[] = [];
  if (tools.length > 0) out.push({ function_declarations: tools.map((t) => {
    const p = geminiSchema(t.inputSchema);
    const has = Object.keys((p["properties"] as object | undefined) ?? {})
      .length > 0;
    return { name: t.name, description: t.description,
      ...(has ? { parameters: p } : {}) };
  }) });
  for (const n of native) out.push(NATIVE[n]);
  return out;
}

/** Micros a token for a model, from the price table. A model with no
 * cached row prices a cached token as input, so a figure is not low. */
export function geminiRates(model: string):
  { in: number; out: number; cached: number } {
  const i = GOOGLE_USAGE_PRICES.rows[`${model}:in`];
  const o = GOOGLE_USAGE_PRICES.rows[`${model}:out`];
  if (!i || !o) throw new Error(`gemini session: no price for ${model}`);
  const c = GOOGLE_USAGE_PRICES.rows[`${model}:cached`];
  return { in: i.micros, out: o.micros, cached: c?.micros ?? i.micros };
}

type Meta = Record<string, number | undefined>;

/** One call's usage and cost; cached tokens at the cached rate. */
export function geminiUsage(m: Meta, model: string):
  { usage: RunUsage; micros: number } {
  const r = geminiRates(model);
  const prompt = (m["promptTokenCount"] ?? 0)
    + (m["toolUsePromptTokenCount"] ?? 0);
  const cached = m["cachedContentTokenCount"] ?? 0;
  const out = (m["candidatesTokenCount"] ?? 0)
    + (m["thoughtsTokenCount"] ?? 0);
  return { usage: { inputTokens: Math.max(0, prompt - cached),
    outputTokens: out, cachedTokens: cached },
  micros: Math.ceil((prompt - cached) * r.in + cached * r.cached
    + out * r.out - 1e-9) };
}

function inline(r: ToolReply): Part[] {
  const out: Part[] = [];
  for (const i of r.images) {
    try {
      out.push({ inline_data: { mime_type: i.mediaType,
        data: readFileSync(i.path).toString("base64") } });
    } catch { /* the record keeps the path; the model gets the text */ }
  }
  return out;
}

const add = (a: RunUsage, b: RunUsage): RunUsage => ({
  inputTokens: a.inputTokens + b.inputTokens,
  outputTokens: a.outputTokens + b.outputTokens,
  cachedTokens: a.cachedTokens + b.cachedTokens });

function raceAbort<T>(p: Promise<T>, s: AbortSignal): Promise<T> {
  return new Promise((ok, no) => {
    const stop = () => no(new Error("aborted"));
    if (s.aborted) return stop();
    s.addEventListener("abort", stop, { once: true });
    p.then((v) => { s.removeEventListener("abort", stop); ok(v); },
      (e) => { s.removeEventListener("abort", stop); no(e); });
  });
}

/** The answers to a model turn's calls, as one user turn: the
 * function responses first, then each picture as an inline part. */
async function answers(r: SessionRequest, calls: Part[]):
  Promise<Content> {
  const resp: Part[] = [];
  const pics: Part[] = [];
  for (const p of calls) {
    const c = p["functionCall"] as { name: string; args?: unknown };
    let reply: ToolReply;
    try { reply = await r.dispatch(c.name, c.args ?? {}); } catch (e) {
      reply = { images: [], text: `the host failed: ${e instanceof Error
        ? e.message : "threw"}` };
    }
    resp.push({ functionResponse: { name: c.name,
      response: { result: reply.text } } });
    pics.push(...inline(reply));
  }
  return { role: "user", parts: [...resp, ...pics] };
}

type Turn = { parts: Part[]; usage: RunUsage; micros: number }
  | { error: string };

async function ask(cfg: Required<GeminiSessionConfig>, r: SessionRequest,
  contents: Content[]): Promise<Turn> {
  const tools = geminiTools(r.tools, r.native);
  const body = JSON.stringify({
    system_instruction: { parts: [{ text: r.system }] }, contents,
    ...(tools.length > 0 ? { tools } : {}),
    ...(r.native.length > 0 ? { tool_config: {
      include_server_side_tool_invocations: true } } : {}),
    // the meter holds the cap against this limit, so it is always set
    generationConfig: { maxOutputTokens: limits.maxOutputTokens } });
  const url = viaRelay(cfg.relay, `${BASE}/models/${r.model}:generateContent`);
  // a run that was stopped sends nothing more: the call is paid for
  if (r.signal.aborted) throw new Error("aborted");
  const res = await raceAbort(cfg.http({ method: "POST", url,
    headers: { "content-type": "application/json", "user-agent": AGENT },
    body }), r.signal);
  const text = new TextDecoder().decode(res.body);
  if (res.status < 200 || res.status > 299) {
    return { error: `google answered ${res.status}: ${text.slice(0, 300)}` };
  }
  const j = JSON.parse(text) as { candidates?: { content?: Content;
    finishReason?: string }[]; usageMetadata?: Meta };
  const u = geminiUsage(j.usageMetadata ?? {}, r.model);
  const parts = j.candidates?.[0]?.content?.parts ?? [];
  if (parts.length === 0) return { error: "google: the answer had no "
    + `content (${j.candidates?.[0]?.finishReason ?? "no reason"})` };
  return { parts, usage: u.usage, micros: u.micros };
}

/** A model session over Gemini through the relay. */
export function marketingGeminiSession(c: GeminiSessionConfig = {}):
  ModelSession {
  return { async run(r: SessionRequest): Promise<SessionEnd> {
    const relay = c.relay ?? geminiRelay();
    if (!relay) return fail("no Gemini relay is set "
      + "(MARKETING_GEMINI_RELAY)");
    if (!c.http && !(new URL(relay).hostname in PAID_HOSTS)) {
      return fail(`the relay ${new URL(relay).hostname} is not a host the `
        + "usage gateway meters, so its calls would go unrecorded");
    }
    const cfg = { http: c.http ?? gatedHttp as GeminiHttp, relay };
    const contents: Content[] = [{ role: "user",
      parts: [{ text: r.first }] }];
    let usage: RunUsage = { inputTokens: 0, outputTokens: 0,
      cachedTokens: 0 };
    let cost = 0;
    for (let turns = 1; ; turns += 1) {
      let t: Turn;
      try { t = await ask(cfg, r, contents); } catch (e) {
        return fail(e instanceof Error ? e.message : "failed",
          r.signal.aborted ? "aborted" : "error", turns - 1, usage, cost);
      }
      if ("error" in t) return fail(t.error, "error", turns, usage, cost);
      usage = add(usage, t.usage);
      cost += t.micros;
      for (const p of t.parts) if (typeof p["text"] === "string"
        && p["thought"] !== true && p["text"] !== "") {
        r.emit({ kind: "message", text: p["text"] });
      }
      r.emit({ kind: "turn", turns, usage, costMicros: cost });
      const calls = t.parts.filter((p) => p["functionCall"] !== undefined);
      const end = { turns, usage, costMicros: cost, cacheWriteTokens: 0 };
      if (calls.length === 0) return { reason: "finished", ...end };
      if (turns >= r.limits.maxTurns) return { reason: "max-turns", ...end };
      if (cost >= r.limits.maxCostMicros) {
        return { reason: "max-cost", ...end };
      }
      contents.push({ role: "model", parts: t.parts });
      contents.push(await answers(r, calls));
    }
  } };
}

function fail(error: string, reason: SessionEnd["reason"] = "error",
  turns = 0, usage: RunUsage = { inputTokens: 0, outputTokens: 0,
    cachedTokens: 0 }, costMicros = 0): SessionEnd {
  return { reason, turns, usage, costMicros, error };
}
