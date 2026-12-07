// The door of a look: a small proxy in this package. Every connection
// the browser makes comes here. The name is resolved once, here; the
// answer is judged by the contract's rule; and the connection goes to
// that very address, so a name cannot resolve one way for the check
// and another for the browser. With an outer proxy the inner one
// chains to it: the outer one resolves the names, and the answer of
// the look says so. After `stop` nothing more leaves.
import { lookup } from "node:dns/promises";
import {
  createServer, request as httpRequest, type IncomingMessage,
  type Server, type ServerResponse,
} from "node:http";
import { connect, isIP, type AddressInfo, type Socket } from "node:net";
import {
  marketingSiteAddressCheck, marketingSiteIpPrivate,
} from "@payroll/contract";

/** How the door is set. `upstream` is an outer proxy's address.
 * `resolve` and `isPrivate` are seams for tests. */
export type DoorOptions = {
  allowLocal?: boolean; upstream?: string;
  resolve?: (host: string) => Promise<string[]>;
  isPrivate?: (ip: string) => boolean;
  /** Told of each refusal: the host and the reason. */
  refused?: (host: string, why: string) => void;
};

/** The door of one look. */
export type Door = {
  /** The address the browser is pointed at. */
  address: string;
  /** Ends the look's traffic: open sockets close, none opens again. */
  stop(): void;
  /** Stops and closes the door. */
  close(): Promise<void>;
  /** True when an outer proxy resolved the names. */
  outer: boolean;
};

type Target = { host: string; port: number };
const bare = (h: string) => h.replace(/^\[|\]$/g, "");

async function resolveAll(host: string): Promise<string[]> {
  const all = await lookup(host, { all: true });
  return all.map((a) => a.address);
}

/** The address to connect to, or why not. The name is judged by the
 * contract, then resolved once; every answer must be public. */
async function judged(t: Target, o: DoorOptions, https: boolean):
  Promise<{ ip: string } | { why: string }> {
  const host = bare(t.host).toLowerCase();
  if (o.allowLocal === true && o.resolve === undefined) {
    return isIP(host) ? { ip: host } : { why: "no name is resolved here" };
  }
  const scheme = https ? "https" : "http";
  const a = marketingSiteAddressCheck(`${scheme}://${t.host}:${t.port}/`);
  if (!a.ok && o.allowLocal !== true) return { why: a.why };
  const priv = o.isPrivate ?? marketingSiteIpPrivate;
  const bad = (ip: string) => o.allowLocal !== true && priv(ip);
  if (isIP(host)) return bad(host) ? { why: "a private or local address" }
    : { ip: host };
  let ips: string[];
  try { ips = await (o.resolve ?? resolveAll)(host); } catch {
    return { why: "the name could not be resolved" };
  }
  if (ips.length === 0) return { why: "the name could not be resolved" };
  if (ips.some(bad)) {
    return { why: "the name resolves to a private or local address" };
  }
  return { ip: ips[0] as string };
}

function split(hostport: string, dflt: number): Target | null {
  const m = /^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/.exec(hostport);
  if (!m) return null;
  const port = m[2] === undefined ? dflt : Number(m[2]);
  return port > 0 && port < 65536 ? { host: m[1] as string, port } : null;
}

function upstreamOf(o: DoorOptions) {
  if (!o.upstream) return null;
  const u = new URL(o.upstream);
  const auth = u.username === "" ? {} : { "proxy-authorization": "Basic "
    + Buffer.from(`${decodeURIComponent(u.username)}:${
      decodeURIComponent(u.password)}`).toString("base64") };
  return { host: u.hostname, port: Number(u.port || 80), auth };
}

/** Starts the door of a look on a port the system picks. */
export async function startDoor(o: DoorOptions): Promise<Door> {
  const sockets = new Set<Socket>();
  const up = upstreamOf(o);
  let stopped = false;
  const hold = (s: Socket) => {
    if (sockets.has(s)) return;
    sockets.add(s);
    s.on("close", () => sockets.delete(s));
    s.on("error", () => undefined);
  };
  const refuse = (host: string, why: string) => o.refused?.(host, why);

  const server: Server = createServer();
  server.on("connection", hold);
  server.on("connect", (req, client: Socket, head) => {
    void tunnel(req, client, head);
  });
  server.on("request", (req, res) => { void forward(req, res); });

  const join = (client: Socket, far: Socket, head: Buffer) => {
    client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
    if (head.length) far.write(head);
    far.pipe(client); client.pipe(far);
  };

  /** Asks the outer proxy for a tunnel to the target. */
  function viaOuter(client: Socket, head: Buffer, t: Target,
    fail: (code: string, why: string) => void) {
    const far = connect(up!.port, up!.host);
    hold(far);
    client.on("close", () => far.destroy());
    far.on("close", () => client.destroy());
    const auth = up!.auth["proxy-authorization"];
    far.on("connect", () => far.write(`CONNECT ${t.host}:${t.port} `
      + `HTTP/1.1\r\nhost: ${t.host}:${t.port}\r\n${auth
        ? `proxy-authorization: ${auth}\r\n` : ""}\r\n`));
    far.once("data", (d) => {
      if (!/^HTTP\/1\.[01] 2\d\d/.test(d.toString("latin1"))) {
        return fail("502 Bad Gateway", "the outer proxy refused");
      }
      join(client, far, head);
    });
  }

  async function tunnel(req: IncomingMessage, client: Socket, head: Buffer) {
    const t = split(req.url ?? "", 443);
    const fail = (code: string, why: string) => {
      refuse(t?.host ?? req.url ?? "", why);
      client.end(`HTTP/1.1 ${code}\r\nconnection: close\r\n\r\n`);
    };
    if (stopped) return fail("403 Forbidden", "stopped");
    if (!t) return fail("400 Bad Request", "bad target");
    const to = up ? await judgedByName(t, true) : await judged(t, o, true);
    if ("why" in to) return fail("403 Forbidden", to.why);
    if (stopped) return fail("403 Forbidden", "stopped");
    if (up) return viaOuter(client, head, t, fail);
    const far = connect(t.port, to.ip);
    hold(far);
    client.on("close", () => far.destroy());
    far.on("close", () => client.destroy());
    far.on("connect", () => join(client, far, head));
  }

  /** With an outer proxy only the name can be judged here. */
  async function judgedByName(t: Target, https: boolean):
    Promise<{ ip: string } | { why: string }> {
    const host = bare(t.host).toLowerCase();
    if (o.allowLocal === true) return { ip: host };
    const a = marketingSiteAddressCheck(`${https ? "https" : "http"}://${
      t.host}:${t.port}/`);
    return a.ok ? { ip: host } : { why: a.why };
  }

  async function forward(req: IncomingMessage, res: ServerResponse) {
    const fail = (code: number, host: string, why: string) => {
      refuse(host, why);
      res.writeHead(code, { connection: "close" }); res.end();
    };
    let u: URL;
    try { u = new URL(req.url ?? ""); } catch {
      return fail(400, "", "bad target");
    }
    if (stopped) return fail(403, u.hostname, "stopped");
    if (u.protocol !== "http:") return fail(403, u.hostname, "not http");
    const t = { host: u.hostname, port: Number(u.port || 80) };
    const to = up ? await judgedByName(t, false) : await judged(t, o, false);
    if ("why" in to) return fail(403, t.host, to.why);
    if (stopped) return fail(403, t.host, "stopped");
    const headers = { ...req.headers };
    delete headers["proxy-connection"];
    const out = httpRequest(up ? { host: up.host, port: up.port,
      path: u.href, method: req.method, headers: { ...headers,
        ...up.auth } } : { host: to.ip, port: t.port,
      path: u.pathname + u.search, method: req.method,
      headers: { ...headers, host: u.host } }, (r) => {
      res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res);
    });
    out.on("socket", hold);
    out.on("error", () => { if (!res.headersSent) fail(502, t.host,
      "no connection"); else res.destroy(); });
    req.pipe(out);
  }

  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  const stop = () => { stopped = true;
    for (const s of sockets) s.destroy(); };
  return { address: `http://127.0.0.1:${port}`, outer: up !== null, stop,
    close: () => new Promise((ok) => { stop();
      server.closeAllConnections(); server.close(() => ok()); }) };
}
