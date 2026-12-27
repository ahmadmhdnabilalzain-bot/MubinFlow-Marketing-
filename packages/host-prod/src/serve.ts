// One health address for each process: `GET /health` answers 200 with
// the host's own report of every part, as on, off or not connected,
// and the operator's health screen shows that report as it is. A half of
// the background that has stopped is named, still with 200: the process
// serves clients too. Nothing
// else is served, and no value of a secret is ever in the answer.
import http from "node:http";
import type { ProdHost } from "./build";

/** Starts the address; the answer says its port. */
export function startHealth(h: ProdHost, port: number, process: string,
  stopped: readonly string[] = []) {
  // a process that answers here never sleeps long on a file's lock: its
  // waits are asynchronous (tools/lib/file-lock.mjs, `untilFree`)
  globalThis.process.env["MF_LOCKS_SERVING"] = "1";
  const server = http.createServer((req, res) => {
    if (req.method !== "GET" || req.url !== "/health") {
      res.writeHead(404).end(); return;
    }
    const r = h.report();
    const bad = r.parts.some((p) => p.state === "not-connected");
    const down = stopped.length > 0;
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ process, ok: true, degraded: bad || down,
      ...(down ? { stopped } : {}), ...r }));
  });
  return new Promise<{ port: number; close(): Promise<void> }>((ok) =>
    server.listen(port, "0.0.0.0", () => ok({
      port: (server.address() as { port: number }).port,
      close: () => new Promise<void>((f) => { server.close(() => f()); }),
    })));
}
