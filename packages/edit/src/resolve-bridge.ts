// Two ways to reach a ResolveSession: a real one (the bridge script,
// run beside the application, talking JSON lines over its pipes) and
// the recorded stand-in (a transcript of calls and answers replayed
// in tests; it refuses a call that differs from the record).
import { spawn } from "node:child_process";
import readline from "node:readline";
import type { ResolveSession } from "./resolve-api";

export type Call = { method: string; params: unknown; result: unknown };

const METHODS = ["hello", "project", "media", "timeline", "cdl", "lut",
  "savedGrade", "sound", "render", "start", "status", "stop", "close"] as
  const;

function proxy(send: (m: string, p: unknown) => Promise<unknown>):
ResolveSession {
  return Object.fromEntries(METHODS.map((m) => [m,
    (p: unknown) => send(m, p)])) as unknown as ResolveSession;
}

/** The bridge script as a child process (python, with Resolve's own
 * environment variables set by the caller). */
export function processSession(cmd: string[], env: NodeJS.ProcessEnv = {}):
ResolveSession & { kill(): void } {
  const [bin, ...args] = cmd;
  const p = spawn(bin as string, args, { env: { ...process.env, ...env },
    stdio: ["pipe", "pipe", "inherit"] });
  const waits = new Map<number, [(v: unknown) => void,
    (e: Error) => void]>();
  readline.createInterface({ input: p.stdout }).on("line", (l) => {
    let r: { id: number; ok: boolean; result?: unknown; error?: string };
    // Resolve's own notices share the pipe: not every line is an answer.
    try { r = JSON.parse(l); } catch { return; }
    if (!r || typeof r !== "object") return;
    const w = waits.get(r.id);
    waits.delete(r.id);
    if (w) r.ok ? w[0](r.result) : w[1](new Error(r.error));
  });
  let dead = false;
  const stopped = () => {
    dead = true;
    waits.forEach(([, no]) => no(new Error("the bridge stopped")));
    waits.clear();
  };
  p.on("exit", stopped);
  p.on("error", stopped); // it never started
  p.stdin.on("error", () => undefined);
  let n = 0;
  const s = proxy((method, params) => new Promise((ok, no) => {
    if (dead) return no(new Error("the bridge stopped"));
    const id = ++n;
    waits.set(id, [ok, no]);
    p.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
  }));
  return Object.assign(s, { kill: () => p.kill() });
}

/** Replays a recorded transcript; a call out of order or with other
 * parameters is an error naming both. */
export function recordedSession(record: Call[]): ResolveSession & {
  left(): number } {
  let i = 0;
  const s = proxy(async (method, params) => {
    const c = record[i++];
    if (!c) throw new Error(`no more recorded calls; got ${method}`);
    const same = c.method === method && JSON.stringify(c.params)
      === JSON.stringify(params);
    if (!same) throw new Error(`call ${i} differs: recorded ${c.method} `
      + `${JSON.stringify(c.params)}, got ${method} ${JSON.stringify(
        params)}`);
    return c.result;
  });
  return Object.assign(s, { left: () => record.length - i });
}

/** Wraps a session and records every call (to make a transcript). */
export function recording(inner: ResolveSession, into: Call[]):
ResolveSession {
  return proxy(async (method, params) => {
    const result = await (inner as unknown as Record<string, (p: unknown) =>
      Promise<unknown>>)[method]!(params);
    into.push({ method, params, result });
    return result;
  });
}
