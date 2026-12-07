// What the browser can reach: only what the door judged. The site is
// served on one loopback address the test calls public; a second
// server on another stands for a private one, and counts every
// connection it gets. A page that tries every road to it must leave
// that count at nought.
import type { IncomingMessage } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";
import { judge, outer, pair, target, type Target } from "./door-kit";
import { files } from "./kit";

const d = findChromium() !== null ? describe : describe.skip;
const open: { close(): Promise<void> }[] = [];
afterEach(async () => {
  for (const x of open.splice(0)) await x.close();
});
const track = <T extends { close(): Promise<void> }>(x: T): T => {
  open.push(x); return x;
};

const SITE = "site.example.com";
const WORKER = "self.onmessage=()=>{};fetch(SECRET).catch(()=>{});"
  + "importScripts&&0;";

/** The page that tries every road to the private server. */
function page(secret: number): string {
  const ip = `http://127.0.0.1:${secret}/`;
  const name = `http://hidden.example.com:${secret}/`;
  return `<!doctype html><html><head><title>t</title></head><body>
<h1>Welcome to the site</h1><p>${"words ".repeat(300)}</p>
<img src="${ip}a.png"><img src="${name}b.png">
<iframe src="${ip}"></iframe><iframe src="${name}"></iframe>
<iframe srcdoc="<iframe src='${ip}'></iframe>"></iframe>
<script>
const SECRET = ${JSON.stringify(ip)};
for (const u of [SECRET, ${JSON.stringify(name)}]) {
  fetch(u, { mode: "no-cors" }).catch(() => 0);
  const x = new XMLHttpRequest(); x.open("GET", u); x.send();
  new EventSource(u); try { new WebSocket(u.replace("http", "ws")); } catch {}
  navigator.sendBeacon && navigator.sendBeacon(u, "x");
}
const b = new Blob(["const SECRET=" + JSON.stringify(SECRET) + ";"
  + ${JSON.stringify(WORKER)}], { type: "text/javascript" });
const w = new Worker(URL.createObjectURL(b));
const s = new SharedWorker(URL.createObjectURL(b));
</script></body></html>`;
}

async function serveSite(secret: number): Promise<Target> {
  return track(await target("127.0.0.2", 0, (req: IncomingMessage) =>
    req.url === "/" ? page(secret) : ""));
}

function look(extra: object = {}) {
  return createSiteLook({ files: files(), seconds: 25,
    isPrivate: judge, resolve: async (h) => h === SITE
      ? ["127.0.0.2"] : ["127.0.0.1"], ...extra });
}
const ask = (port: ReturnType<typeof look>, p: number, path = "/") =>
  port.look("c1", { address: `http://${SITE}:${p}${path}`,
    view: "desktop", allowed: [SITE] }) as Promise<any>;

d("the browser reaches only what the door judged", () => {
  it("never connects to a private server by any road, frames and "
    + "workers included", async () => {
    const { shut } = await pair().then((p) => ({ shut: track(p.shut),
      open: track(p.open) }));
    const site = await serveSite(shut.port);
    const r = await ask(look(), site.port);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    await new Promise((ok) => setTimeout(ok, 500));
    expect(shut.connections).toBe(0);
  });
  it("is the same through an outer proxy, and says so", async () => {
    const { shut } = await pair().then((p) => ({ shut: track(p.shut),
      open: track(p.open) }));
    const site = await serveSite(shut.port);
    const o = track(await outer());
    const r = await ask(look({ allowLocal: true, upstream: o.url,
      resolve: undefined, isPrivate: undefined }), site.port);
    expect(r.ok).toBe(true);
    expect(r.looked.resolvedBy).toBe("outer-proxy");
    expect(o.asked.length).toBeGreaterThan(0);
  });
  it("does not say it without an outer proxy", async () => {
    const { shut } = await pair().then((p) => ({ shut: track(p.shut),
      open: track(p.open) }));
    const site = await serveSite(shut.port);
    const r = await ask(look(), site.port);
    expect(r.looked.resolvedBy).toBeUndefined();
  });
  it("refuses a page whose name resolves to a private server, and the "
    + "server hears nothing", async () => {
    const { shut } = await pair().then((p) => ({ shut: track(p.shut),
      open: track(p.open) }));
    const r = await look({ resolve: async () => ["127.0.0.1"] })
      .look("c1", { address: `http://${SITE}:${shut.port}/`,
        view: "desktop", allowed: [SITE] }) as any;
    expect(r.ok).toBe(false);
    expect(r.code).toBe("site-refused");
    expect(r.message).toMatch(/private or local/);
    expect(shut.connections).toBe(0);
  });
  it("sends nothing after a look has been stopped", async () => {
    const { shut } = await pair().then((p) => ({ shut: track(p.shut),
      open: track(p.open) }));
    let ticks = 0;
    const site = track(await target("127.0.0.2", 0, (req) => {
      if (req.url === "/tick") { ticks += 1; return ""; }
      return `<html><body><h1>Hi</h1><p>${"w ".repeat(300)}</p><script>
setInterval(() => fetch("/tick").catch(() => 0), 20);
setTimeout(() => { location.href = "http://other.example.com:${
  shut.port}/"; }, 600);</script></body></html>`;
    }));
    const r = await ask(look({ seconds: 10 }), site.port);
    const at = ticks;
    await new Promise((ok) => setTimeout(ok, 600));
    expect(ticks).toBe(at);
    expect(shut.connections).toBe(0);
    expect(r).toBeDefined();
  });
});

d("a server of the test's own, reached by name", () => {
  it("is served through the door to the address judged", async () => {
    const site = track(await target("127.0.0.2", 0, () =>
      `<html><head><title>Judged</title></head><body><h1>Hello</h1>`
      + `<p>${"w ".repeat(300)}</p></body></html>`));
    const r = await ask(look(), site.port);
    expect(r.ok).toBe(true);
    expect(r.looked.facts.page.value.title).toBe("Judged");
    expect(site.hosts[0]).toBe(`${SITE}:${site.port}`);
  });
});
