// A look never sends anything to a site it reads: not from the page,
// not from a frame of another site, a worker or a window it opens.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { lock } from "../src/session";
import { createSiteLook } from "../src/look";
import { files } from "./kit";

const got: string[] = [];
const servers: Server[] = [];
let page = "";
const send = (tag: string) => `
fetch("/in?${tag}-fetch", { method: "POST", body: "x" }).catch(() => 0);
navigator.sendBeacon && navigator.sendBeacon("/in?${tag}-beacon", "x");
const x = new XMLHttpRequest(); x.open("PUT", "/in?${tag}-xhr"); x.send("x");`;
const form = (tag: string) => `<form id=f method=post action="/in?${tag}-form">
<input name=a value=1></form><script>
document.createElement("form").submit.call(document.getElementById("f"));
${send(tag)}
new Worker("/w.js?${tag}");
window.open("/pop?${tag}");
const a = document.createElement("a");
a.href = "/pop?${tag}-link"; a.target = "_blank";
document.body.append(a); a.click();
if (window.SharedWorker) new SharedWorker("/w.js?${tag}-shared");
addEventListener("pagehide", () => fetch("/in?${tag}-leaving",
  { method: "POST", body: "x", keepalive: true }));
</script>`;

async function serve(host: string, html: (path: string) => string) {
  const s = createServer((req, res) => {
    const u = req.url ?? "/";
    if (!["GET", "HEAD"].includes(req.method ?? "")) got.push(u);
    const js = u.startsWith("/w.js");
    if (u.startsWith("/pop")) got.push(`opened ${u}`);
    res.writeHead(200, { "content-type": js ? "text/javascript"
      : "text/html" });
    res.end(js ? `const t = location.search.slice(1);
      fetch("/in?" + t + "-worker", { method: "POST", body: "x" })
        .catch(() => 0);` : html(u));
  });
  await new Promise<void>((ok) => s.listen(0, host, ok));
  servers.push(s);
  return `http://${host}:${(s.address() as AddressInfo).port}`;
}

beforeAll(async () => {
  const other = await serve("127.0.0.2", (u) => u.startsWith("/pop")
    ? `<script>${send("frame-popup")}</script>` : form("frame"));
  page = await serve("127.0.0.1", (u) => u.startsWith("/pop")
    ? `<script>${send("popup")}</script>`
    : `<title>a</title><h1>Hello</h1><iframe src="${other}/in-frame">
      </iframe>${form("top")}`);
});
afterAll(() => { for (const s of servers) { s.closeAllConnections();
  s.close(); } });

describe.skipIf(findChromium() === null)("review-look: nothing is sent",
  () => {
    it("by any frame, worker or window of the page", async () => {
      const port = createSiteLook({ files: files(), seconds: 30,
        allowLocal: true });
      const r = await port.look("c1", { address: page, view: "desktop",
        allowed: ["127.0.0.1"] });
      expect(r.ok).toBe(true);
      // whatever a closing window let go has arrived by now
      await new Promise((ok) => setTimeout(ok, 500));
      expect(got).toEqual([]);
    }, 60_000);
  });

it("keeps a stranger's sites apart: no browser turns isolation off", () => {
  expect(lock("http://127.0.0.1:1").join(" "))
    .not.toMatch(/site-per-process|IsolateOrigins|site-isolation/);
});
