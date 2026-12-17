// A local stand-in for a provider's sign-in and DNS pages, built from
// the guides' masked screens (LEDGER 4np, 4kg): same labels, same
// order, same path shapes. It holds a made-up login and a made-up
// domain. It is NOT the provider: nothing here proves how the real
// pages behave. `hits` lists every path the browser asked for, so a
// test can see where the runner went.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export type MockOptions = {
  provider: "godaddy" | "cloudflare"; domain: string;
  user: string; pass: string; code?: string;
  /** A page the mock sends the browser to after sign-in, to test the
   * off-list rule. */
  detourTo?: string;
};
export type Mock = { origin: string; host: string; hits: string[];
  rows: () => { type: string; name: string; value: string }[];
  close: () => Promise<void>; signedInWith: string[] };

const ACCT = "0123456789abcdef0123456789abcdef";
const page = (body: string) => "<!doctype html><meta charset=utf-8>"
  + `<title>mock</title><body>${body}</body>`;
const LOGIN = (a: string) => page("<h1>Sign in</h1>"
  + `<form method=post action="${a}"><label>Username `
  + "<input name=username></label><label>Password "
  + "<input type=password name=password></label>"
  + "<button>Sign in</button></form>");
const CODE = (path: string) => page("<h1>Verification code</h1>"
  + `<form method=post action=${path}><input name=code `
  + "autocomplete=one-time-code><button>Verify</button></form>");

function formHtml(p: MockOptions["provider"]) {
  const v = p === "godaddy" ? "Value" : "IPv4 address";
  const proxy = p === "cloudflare" ? "<label for=px>Proxy status</label>"
    + "<input type=checkbox id=px checked>" : "";
  return "<form id=f hidden><label for=t>Type</label><select id=t>"
    + "<option>A</option><option>CNAME</option></select>"
    + "<label for=n>Name</label><input id=n>"
    + `<label for=v id=lv>${v}</label><input id=v>${proxy}`
    + "<button type=button id=s>Save</button></form>";
}
const SCRIPT = "<script>const q=(i)=>document.getElementById(i);"
  + "q('t').onchange=()=>{if(q('px'))q('lv').textContent="
  + "q('t').value==='A'?'IPv4 address':'Target'};"
  + "q('o').onclick=()=>{q('f').hidden=false};"
  + "q('s').onclick=async()=>{await fetch('/api/records',{method:"
  + "'POST',body:JSON.stringify({type:q('t').value,name:q('n').value,"
  + "value:q('v').value})});location.reload()}</script>";

export async function startMock(o: MockOptions): Promise<Mock> {
  const CODEPATH = o.provider === "godaddy" ? "/v1/code" : "/login/code";
  const hits: string[] = []; const signedInWith: string[] = [];
  const records: { type: string; name: string; value: string }[] = [];
  const dns = o.provider === "godaddy" ? `/control/dns/${o.domain}`
    : `/${ACCT}/${o.domain}/dns`;
  const home = o.provider === "godaddy" ? "/control/portfolio"
    : `/${ACCT}/`;
  const domainPage = o.provider === "godaddy"
    ? `/control/portfolio/${o.domain}` : `/${ACCT}/${o.domain}`;
  const table = () => "<table>" + records.map((r) => `<tr><td>${r.type}`
    + `</td><td>${r.name}</td><td>${r.value}</td></tr>`).join("")
    + "</table>";
  const tabs = o.provider === "godaddy"
    ? `<a role=tab href="${dns}">DNS Records</a>`
    : `<a href="${dns}">Records</a>`;
  const route = (m: string, u: string, body: string): [number, string,
    string?] => {
    if (m === "POST" && u === "/api/records") {
      records.push(JSON.parse(body)); return [200, "ok"];
    }
    if (m === "POST" && (u === "/" || u === "/login")) {
      const f = new URLSearchParams(body);
      signedInWith.push(f.get("username") ?? "", f.get("password") ?? "");
      if (f.get("username") !== o.user || f.get("password") !== o.pass) {
        return [401, LOGIN(u)]; }
      return [302, "", o.code ? CODEPATH : o.detourTo ?? home];
    }
    if (m === "POST" && u === CODEPATH) {
      const ok = new URLSearchParams(body).get("code") === o.code;
      return ok ? [302, "", o.detourTo ?? home] : [401, CODE(CODEPATH)];
    }
    if (u === CODEPATH) return [200, CODE(CODEPATH)];
    if (u === "/" || u === "/login") return [200, LOGIN(u)];
    if (u === home) return [200, page(`<a href="${domainPage}">`
      + `${o.domain}</a>`)];
    if (u === domainPage) return [200, page(o.provider === "godaddy"
      ? `<a role=tab href="${dns}">DNS</a>`
      : `<a href="${dns}">DNS</a>`)];
    if (u === dns || u === `${dns}/records`) return [200, page(tabs
      + `<button id=o>${o.provider === "godaddy" ? "Add New Record"
        : "+ Add record"}</button>` + formHtml(o.provider) + table()
      + SCRIPT)];
    return [200, page(`<h1>${u}</h1>`)];
  };
  const server: Server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += String(c); });
    req.on("end", () => {
      const u = (req.url ?? "/").split("?")[0] as string;
      if (req.method === "GET") hits.push(u);
      const [status, html, loc] = route(req.method ?? "GET", u, body);
      res.writeHead(status, { "content-type": "text/html",
        ...(loc ? { location: loc } : {}) });
      res.end(html);
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const host = `127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { origin: `http://${host}`, host, hits, signedInWith,
    rows: () => records,
    close: () => new Promise((r) => server.close(() => r())) };
}
