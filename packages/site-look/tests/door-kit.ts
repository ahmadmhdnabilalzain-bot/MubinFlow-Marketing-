// Servers the tests run themselves: a target that counts the
// connections it gets, and an outer proxy that records what it is
// asked for. Loopback answers on every 127.x address, so one address
// can stand for "public" and another for "private".
import {
  createServer, request as httpRequest, type IncomingMessage, type Server,
} from "node:http";
import { connect, type AddressInfo, type Socket } from "node:net";

export type Target = { server: Server; port: number; ip: string;
  connections: number; hosts: string[]; close(): Promise<void> };

export async function target(ip: string, port = 0,
  body: (req: IncomingMessage) => string = () => "hello"): Promise<Target> {
  const t = { connections: 0, hosts: [] as string[] } as Target;
  t.ip = ip;
  t.server = createServer((req, res) => {
    t.hosts.push(String(req.headers["host"]));
    res.writeHead(200, { "content-type": "text/html" });
    res.end(body(req));
  });
  t.server.on("connection", () => { t.connections += 1; });
  await new Promise<void>((ok) => t.server.listen(port, ip, ok));
  t.port = (t.server.address() as AddressInfo).port;
  t.close = () => new Promise((ok) => { t.server.closeAllConnections();
    t.server.close(() => ok()); });
  return t;
}

/** A pair on one port: one address the test calls public, one private. */
export async function pair() {
  for (let k = 0; k < 20; k++) {
    const open = await target("127.0.0.2");
    try { return { open, shut: await target("127.0.0.1", open.port) }; }
    catch { await open.close(); }
  }
  throw new Error("no free port on both addresses");
}

export const judge = (ip: string) => ip === "127.0.0.1";

/** What a client sees of a CONNECT through a door. */
export function connectThrough(door: string, hostport: string):
  Promise<{ status: string; socket: Socket }> {
  const u = new URL(door);
  return new Promise((ok) => {
    const s = connect(Number(u.port), u.hostname, () =>
      s.write(`CONNECT ${hostport} HTTP/1.1\r\nhost: ${hostport}\r\n\r\n`));
    s.once("data", (d) => ok({ status: d.toString().split("\r\n")[0] ?? "",
      socket: s }));
    s.on("error", () => ok({ status: "error", socket: s }));
    s.on("close", () => ok({ status: "closed", socket: s }));
  });
}

/** An absolute-address GET through a door. */
export function getThrough(door: string, address: string):
  Promise<{ status: number; body: string }> {
  const u = new URL(door);
  return new Promise((ok) => {
    const r = httpRequest({ host: u.hostname, port: Number(u.port),
      path: address, headers: { host: new URL(address).host } }, (res) => {
      let b = "";
      res.on("data", (c) => { b += c; });
      res.on("end", () => ok({ status: res.statusCode ?? 0, body: b }));
    });
    r.on("error", () => ok({ status: 0, body: "" }));
    r.end();
  });
}

/** An outer proxy that records the targets it is asked for, and
 * connects to them as named. */
export async function outer() {
  const asked: string[] = [];
  const server = createServer((req, res) => {
    asked.push(req.url ?? "");
    const u = new URL(req.url ?? "");
    const out = httpRequest({ host: u.hostname, port: Number(u.port || 80),
      path: u.pathname + u.search, method: req.method,
      headers: req.headers }, (r) => {
      res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); });
    out.on("error", () => res.end());
    req.pipe(out);
  });
  server.on("connect", (req, client: Socket, head) => {
    asked.push(`CONNECT ${req.url}`);
    const [h, p] = String(req.url).split(":");
    const far = connect(Number(p), h as string, () => {
      client.write("HTTP/1.1 200 OK\r\n\r\n");
      if (head.length) far.write(head);
      far.pipe(client); client.pipe(far);
    });
    far.on("error", () => client.destroy());
    client.on("error", () => far.destroy());
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}`, asked,
    close: () => new Promise<void>((ok) => { server.closeAllConnections();
      server.close(() => ok()); }) };
}
