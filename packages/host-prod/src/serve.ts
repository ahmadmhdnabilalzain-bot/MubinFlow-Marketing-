// One health address for each process: `GET /health` answers 200 with
// the host's own report of every part, as on, off or not connected,
// and the operator's health screen shows that report as it is. It answers
// 503, naming it, once a half of the background has stopped. Nothing
// else is served, and no value of a secret is ever in the answer.
import http from "node:http";
import type { ProdHost } from "./build";

/** Starts the address; the answer says its port. */
export function startHealth(h: ProdHost, port: number, process: string,
  stopped: readonly string[] = []) {
  const server = http.createServer((req, res) => {
    if (req.method !== "GET" || req.url !== "/health") {
      res.writeHead(404).end(); return;
    }
    const r = h.report();
    const bad = r.parts.some((p) => p.state === "not-connected");
    const ok = stopped.length === 0;
    res.writeHead(ok ? 200 : 503, { "content-type": "application/json" });
    res.end(JSON.stringify({ process, ok, degraded: bad || !ok,
      ...(ok ? {} : { stopped }), ...r }));
  });
  return new Promise<{ port: number; close(): Promise<void> }>((ok) =>
    server.listen(port, "0.0.0.0", () => ok({
      port: (server.address() as { port: number }).port,
      close: () => new Promise<void>((f) => { server.close(() => f()); }),
    })));
}
