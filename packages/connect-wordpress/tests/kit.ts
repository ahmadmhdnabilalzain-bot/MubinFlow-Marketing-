// Shared by the tests: a made-up client, a password made at run time
// (never a real one), an in-memory vault and a small local WordPress
// on 127.0.0.1 that keeps its records in memory and logs each request.
// Nothing here reaches a live site.
import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach } from "vitest";
import {
  marketingMemorySecrets, marketingTestClock,
} from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createWordPressConnector, memoryJournal } from "../src";
import type { WordPressOptions } from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-11T08:00:00.000Z";
export const USER = "editor";
type J = Record<string, any>;

export const rec = (id: number, over: J = {}) => ({ id, slug: `p${id}`,
  link: `https://demo.example/p${id}/`, status: "publish",
  modified_gmt: "2026-12-01T00:00:00", title: { raw: "About us" },
  content: { raw: "<h2>Our story</h2><p>We bake bread in Dubai. Visit "
    + "our shop.</p>" },
  meta: { _yoast_wpseo_metadesc: "Bakery in Dubai" }, ...over });

export type Fake = {
  db: Map<string, J>; log: { method: string; path: string; body?: J }[];
  redirects: J[]; dropWrites: boolean; namespaces: string[];
  echoPassword: boolean;
};

const sing = (t: string | undefined) => t === "media" ? t
  : t?.replace(/s$/, "");

function route(f: Fake, pw: string, m: string, u: URL, b: J | undefined):
[number, unknown, J?] {
  const p = u.pathname.replace("/wp-json", "") || "/";
  if (f.echoPassword && p === "/wp/v2/pages") return [500,
    { message: `boom ${pw}` }];
  if (p === "/") return [200, { name: "Demo Bakery",
    namespaces: f.namespaces }];
  if (p === "/wp/v2/users/me") return [200, { slug: USER,
    capabilities: { edit_pages: true, edit_posts: true } }];
  const one = /^\/wp\/v2\/(pages|posts|media)\/(\d+)$/.exec(p);
  const many = /^\/wp\/v2\/(pages|posts|media)$/.exec(p);
  if (one) return item(f, m, `${sing(one[1])}:${one[2]}`, b);
  if (many) { const all = [...f.db].filter(([k]) =>
    k.startsWith(`${sing(many[1])}:`)).map(([, v]) => v);
  const per = Number(u.searchParams.get("per_page") ?? 10);
  const pg = Number(u.searchParams.get("page") ?? 1);
  return [200, all.slice((pg - 1) * per, pg * per),
    { "x-wp-totalpages": String(Math.ceil(all.length / per)) }]; }
  if (p === "/wp/v2/menus") return [200, [{ id: 3, name: "Main" }]];
  if (p === "/wp/v2/menu-items") return [200, [{ id: 9,
    title: { raw: "Shop" }, url: "https://demo.example/shop/",
    parent: 0, menu_order: 1 }]];
  return redirection(f, m, p, u, b);
}

function item(f: Fake, m: string, key: string, b: J | undefined):
[number, unknown] {
  const r = f.db.get(key);
  if (!r) return [404, { message: "Not found" }];
  if (m === "POST" && b && !f.dropWrites) {
    if (b.title !== undefined) r.title = { raw: b.title };
    if (b.content !== undefined) r.content = { raw: b.content };
    if (b.alt_text !== undefined) r.alt_text = b.alt_text;
    if (b.meta) r.meta = { ...r.meta, ...b.meta };
  }
  return [200, r];
}

function redirection(f: Fake, m: string, p: string, u: URL,
  b: J | undefined): [number, unknown] {
  if (!f.namespaces.includes("redirection/v1")) return [404,
    { message: "No route" }];
  if (p === "/redirection/v1/redirect" && m === "POST") {
    f.redirects.push({ id: f.redirects.length + 100, url: b?.url,
      action_code: b?.action_code, action_data: b?.action_data });
    return [200, { items: f.redirects }];
  }
  if (p === "/redirection/v1/redirect") {
    const q = u.searchParams.get("filterBy[url]");
    return [200, { items: f.redirects.filter((r) => r.url === q) }];
  }
  if (p === "/redirection/v1/bulk/redirect/delete") {
    f.redirects = f.redirects.filter((r) => !b?.items.includes(r.id));
    return [200, { items: f.redirects }];
  }
  return [404, { message: "No route" }];
}

function serve(fake: Fake, pw: string): Server {
  const want = "Basic " + Buffer.from(`${USER}:${pw}`).toString("base64");
  return createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const u = new URL(req.url ?? "/", "http://x");
      const raw = Buffer.concat(chunks).toString();
      const b = raw ? JSON.parse(raw) as J : undefined;
      fake.log.push({ method: req.method ?? "", path: u.pathname
        + u.search, ...(b ? { body: b } : {}) });
      const [st, out, h] = req.headers.authorization === want
        ? route(fake, pw, req.method ?? "GET", u, b)
        : [401, { message: "Sorry, you are not allowed" }, undefined];
      res.writeHead(st, { "content-type": "application/json", ...h });
      res.end(JSON.stringify(out));
    });
  });
}

const open: Server[] = [];
afterEach(() => { for (const s of open.splice(0)) s.close(); });

export async function rig(over: { fake?: Partial<Fake>;
  opts?: Partial<WordPressOptions>; noToken?: boolean;
  password?: string; user?: string } = {}) {
  const pw = over.password ?? "ab12 CD34 " + randomUUID();
  const fake: Fake = { db: new Map(), log: [], redirects: [],
    dropWrites: false, echoPassword: false,
    namespaces: ["wp/v2", "redirection/v1"], ...over.fake };
  if (!over.fake?.db) {
    fake.db.set("page:1", rec(1)); fake.db.set("page:2", rec(2, {
      title: { raw: "Contact" }, content: { raw: "<h2>Find us</h2>" } }));
    fake.db.set("post:7", rec(7, { meta: [] }));
    fake.db.set("media:5", { id: 5, source_url: "https://d.example/a.jpg",
      mime_type: "image/jpeg", title: { raw: "a" }, alt_text: "" });
  }
  const srv = serve(fake, pw);
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  open.push(srv);
  const port = (srv.address() as AddressInfo).port;
  const secrets = marketingMemorySecrets();
  const clock = marketingTestClock(START);
  const minted = marketingMintCapabilities({}, ["site-integration"]);
  if (!minted.ok) throw new Error("mint");
  const s = await secrets.seal(CLIENT, { purpose: "site-integration",
    value: pw });
  if (!s.ok) throw new Error("seal");
  const journal = memoryJournal();
  const wp = createWordPressConnector({ secrets, journal,
    adapter: minted.capabilities.adapter, clock: clock.port,
    allowLoopback: true,
    site: (c) => (c === CLIENT ? { baseUrl: `http://127.0.0.1:${port}`,
      user: over.user ?? USER, ...(over.noToken ? {} : { tokenRef: s.ref }) }
      : undefined), ...over.opts });
  return { wp, fake, pw, journal, clock: clock.test };
}
