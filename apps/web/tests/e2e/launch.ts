// Starts a server for a browser test on a free port of its own and
// waits for it. A server that stops, or never answers, fails the test at
// once with what it printed: a test never goes on against nothing, or
// against a server left over on a fixed port.
import { spawn } from "node:child_process";
import { createServer } from "node:net";

export function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.once("error", reject);
    s.listen(0, () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
  });
}

export type Launch = {
  command: string; args: (port: number) => string[];
  env: (port: number) => NodeJS.ProcessEnv;
  cwd: string; ready: string; waitMs?: number;
};

export type Server = { url: string; stop(): void };

export async function launch(o: Launch): Promise<Server> {
  const port = await freePort();
  const child = spawn(o.command, o.args(port), { cwd: o.cwd,
    env: o.env(port), stdio: ["ignore", "pipe", "pipe"], detached: true });
  let said = "";
  let gone: string | undefined;
  const keep = (b: Buffer) => { said = (said + b.toString()).slice(-4000); };
  child.stdout?.on("data", keep);
  child.stderr?.on("data", keep);
  child.on("error", (e) => { gone = e.message; });
  child.on("exit", (code, signal) => { gone = `exit ${code ?? signal}`; });
  const stop = () => {
    try { process.kill(-(child.pid as number), "SIGTERM"); }
    catch { /* gone */ }
  };
  const url = `http://localhost:${port}`;
  const until = Date.now() + (o.waitMs ?? 180_000);
  while (!gone && Date.now() < until) {
    try {
      const r = await fetch(`${url}${o.ready}`,
        { signal: AbortSignal.timeout(until - Date.now()) });
      if (r.ok && !gone) return { url, stop };
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  stop();
  throw new Error(`the application did not start (${gone
    ?? "no answer in time"}):\n${said}`);
}
