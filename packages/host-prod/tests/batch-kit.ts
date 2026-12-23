// Local stand-ins for the two outside services of the batched ask: the
// Message Batches API (submit, status, results, cancel, as its page
// describes them: platform.claude.com/docs/en/build-with-claude/
// batch-processing) and the Claude command line. No model is called and
// nothing is paid.
import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import { vi } from "vitest";
import { stepOf } from "../../../tools/lib/gen-loop-fake.mjs";

const HOST = "https://api.anthropic.com/v1/messages/batches";
export const VERDICT = '{"verdict":"approved","notes":["grounded"]}';
export const REPORT = "This month the audit fixes were handed over.";

/** What a seat answers for a request's whole text. */
export function answerFor(all: string): string {
  if (/"verdict"/.test(all)) return VERDICT;
  if (stepOf(all) === "review") {
    return JSON.stringify({ adjustments: [], checked: [...all.matchAll(
      /## segment (\S+)/g)].map((m) => ({ segment: m[1], reason: "read" })) });
  }
  if (all.includes("Name specific businesses")) return "Try Demo Bakery.";
  return REPORT;
}

type Batch = { id: string; custom: string; params: any; at: string;
  status: "in_progress" | "canceling" | "ended"; canceled?: boolean };

export function batchApi() {
  const made: Batch[] = [], paid: string[] = [];
  let ready = false, clock = Date.now();
  const counts = (b: Batch) => ({ processing: b.status === "ended" ? 0 : 1,
    succeeded: 0, errored: 0, canceled: 0, expired: 0 });
  const view = (b: Batch) => ({ id: b.id, created_at: b.at,
    processing_status: b.status, request_counts: counts(b) });
  const json = (v: unknown) => new Response(JSON.stringify(v), {
    status: 200, headers: { "content-type": "application/json" } });
  const line = (b: Batch) => b.canceled ? { custom_id: b.custom,
    result: { type: "canceled" } } : { custom_id: b.custom, result: {
      type: "succeeded", message: { model: b.params.model,
        stop_reason: "end_turn", content: [{ type: "text",
          text: answerFor(JSON.stringify(b.params)) }],
        usage: { input_tokens: 1000, output_tokens: 100 } } } };
  const route = (url: string, method: string, body?: string) => {
    if (method === "POST" && url === HOST) {
      const r = JSON.parse(body!).requests[0];
      const b: Batch = { id: `msgbatch_${made.length + 1}`,
        custom: r.custom_id, params: r.params, status: "in_progress",
        at: new Date(clock).toISOString() };
      made.push(b);
      return json(view(b));
    }
    const [, id, rest] = /batches\/(\w+)(?:\/(\w+))?/.exec(url)!;
    const b = made.find((x) => x.id === id)!;
    if (rest === "cancel") {
      b.status = "canceling";
      return json(view(b));
    }
    if (rest === "results") {
      if (!b.canceled) paid.push(b.id);
      return new Response(`${JSON.stringify(line(b))}\n`, { status: 200 });
    }
    if (b.status === "canceling") {
      Object.assign(b, { status: "ended", canceled: true });
    } else if (ready) b.status = "ended";
    return json(view(b));
  };
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", async (url: any, init: RequestInit = {}) => {
    const href = String(url);
    return href.startsWith(HOST) ? route(href, init.method ?? "GET",
      init.body as string | undefined) : real(url, init);
  });
  return { made, paid, finish: () => { ready = true; },
    hold: () => { ready = false; },
    /** The provider says these batches were made this long ago. */
    backdate: (ms: number) => { clock = Date.now() - ms;
      for (const b of made) b.at = new Date(clock).toISOString(); } };
}

/** The command line, answering on its stream as the real one does. */
export function commandLine() {
  const calls: string[] = [];
  const spawn = (_: string, args: string[]) => {
    const p = Object.assign(new EventEmitter(), {
      stdout: new EventEmitter(), stderr: new EventEmitter(),
      stdin: { end: (sent: string) => {
        const model = /opus/.test(args[args.indexOf("--model") + 1]!)
          ? "claude-opus-5-6" : "claude-sonnet-5-6";
        const file = args.indexOf("--system-prompt-file");
        const system = file < 0 ? "" : readFileSync(args[file + 1]!, "utf8");
        const all = `${args.join(" ")} ${system} ${sent}`;
        calls.push(all);
        queueMicrotask(() => {
          p.stdout.emit("data", `${JSON.stringify({ type: "result",
            result: answerFor(all), total_cost_usd: 0.01, session_id: "s",
            modelUsage: { [model]: {} },
            usage: { input_tokens: 10, output_tokens: 10 } })}\n`);
          p.emit("close", 0);
        });
      } } });
    return p;
  };
  return { calls, spawn };
}
