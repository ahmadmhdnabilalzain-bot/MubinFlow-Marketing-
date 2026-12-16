// A small site served from the test itself: a page in English, one in
// Arabic, a form, a slow picture, a sitemap, a robots file.
import { createServer, type IncomingMessage, type Server }
  from "node:http";
import type { AddressInfo } from "node:net";
import {
  marketingMemoryFiles, type MarketingClock,
} from "@payroll/marketing/marketing";

export const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }),
  localDate: async () => ({ ok: true, date: "2026-12-06" }) };

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUl"
  + "EQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");

const EN = `<!doctype html><html lang="en"><head><title>Sand Cafe</title>
<meta name="viewport" content="width=device-width">
<meta name="description" content="Coffee by the sea">
<link rel="canonical" href="http://127.0.0.1/">
<meta name="robots" content="index,follow">
<link rel="alternate" hreflang="ar" href="/ar">
<script type="application/ld+json">{"@type":"CafeOrCoffeeShop"}</script>
<style>body{font-family:Georgia,serif;background:#fff;color:#111}
.tall{height:2600px;background:#e0e0e0}
@media (max-width:600px){.tall{height:1000px}}</style></head><body>
<h1>Welcome to Sand Cafe</h1><h2>Fresh every morning</h2>
<p>We roast our beans daily and serve them warm.</p>
<a href="/menu">Menu</a> <a href="http://elsewhere.test/">Away</a>
<img src="/slow.png" alt="" width="200"><img src="/pic.png" alt="a cup">
<form method="post" action="/book"><label>Name<input name="who"
 required></label><input type="email" name="mail" placeholder="Email">
<input type="hidden" name="secret" value="x"><button>Book a table</button>
</form><div class="tall"></div>
<script>console.error("boom on the page");document.cookie="seen=1"</script>
</body></html>`;

const AR = `<!doctype html><html lang="ar" dir="rtl"><head>
<title>مقهى الرمال</title></head><body><h1>أهلاً بكم في مقهى الرمال</h1>
<p>نحمّص حبوبنا كل يوم ونقدمها دافئة</p></body></html>`;

export type Site = { url: string; host: string; server: Server;
  seen: { ua: string[]; cookies: string[]; posts: number };
  close(): Promise<void> };

function route(req: IncomingMessage, seen: Site["seen"],
  base: () => string) {
  seen.ua.push(String(req.headers["user-agent"]));
  if (req.url === "/") seen.cookies.push(String(req.headers["cookie"] ?? ""));
  if (req.method === "POST") seen.posts += 1;
  const u = req.url ?? "/";
  if (u === "/") return { type: "text/html", body: EN,
    headers: { "set-cookie": "visit=1; Path=/" } };
  if (u === "/ar") return { type: "text/html; charset=utf-8", body: AR };
  if (u === "/pic.png") return { type: "image/png", body: PNG };
  if (u === "/slow.png") return { type: "image/png", body: PNG, wait: 900 };
  if (u === "/sitemap.xml") return { type: "application/xml",
    body: "<urlset><url><loc>x</loc></url></urlset>" };
  if (u === "/robots.txt") return { type: "text/plain",
    body: "User-agent: *\nAllow: /" };
  if (u === "/out") return { type: "text/html", status: 302,
    body: "", headers: { location: "http://elsewhere.test/" } };
  if (u === "/private") return { type: "text/html", status: 401,
    body: "<h1>Sign in</h1>" };
  if (u === "/to-login") return { type: "text/html", status: 302,
    body: "", headers: { location: "/login" } };
  if (u === "/login") return { type: "text/html", body: `<html><body>
<form><input name=u><input type=password name=p><button>Log in</button>
</form></body></html>` };
  if (u === "/profile") return { type: "text/html", body: `<html><body>
<h1>Brand profile</h1><p>${"words ".repeat(300)}</p>
<div role=dialog style="position:fixed;top:0;left:0;background:#fff">
<input type=password name=p></div></body></html>` };
  if (u === "/hang") return { type: "text/html", body: "", wait: 30000 };
  if (u === "/post") return { type: "text/html", body: `<html><body>
<form id=f method=post action=/book><input name=a value=1></form>
<script>document.getElementById("f").submit()</script></body></html>` };
  if (u === "/cheap") return { type: "text/html", body: `<html lang="en">
<head><title>Cheap page</title><meta name="description" content="Plain">
<link rel="canonical" href="/cheap"></head><body>
<header><a href="/">Home</a><a href="/menu">Menu</a></header>
<h1>Cheap</h1><p>Some words on the page here.</p>
<article><a href="https://www.instagram.example/p/AAA/"><time
 datetime="2026-11-30T08:00:00Z">30 Nov</time></a></article>
<a href="/deep">Deep</a><form><input name=q></form>
<footer><a href="https://www.instagram.com/sand.cafe/">Instagram</a>
<a href="https://wa.me/971500000000">WhatsApp</a></footer>
</body></html>` };
  if (u === "/logo") return { type: "text/html", body: `<html lang="en">
<head><title>Logo page</title><link rel="icon" href="/fav.png">
<meta property="og:image" content="/share.png"></head><body>
<header><a href="/"><img class="site-logo" src="/logo.svg" alt="Sand">
</a></header><h1>Logo</h1><p>Words here.</p></body></html>` };
  if (u === "/next") return { type: "text/html", body: `<html lang="en">
<head><title>Next page</title></head><body><header><img alt="Brand logo"
 src="/_next/image?url=%2Fmedia%2Flogo-blue.svg&w=96&q=75"></header>
<h1>Next</h1></body></html>` };
  if (u === "/brand") return { type: "text/html", body: `<html lang="en">
<head><title>Brand page</title></head><body><header>
<a id="header-brand" aria-label="Sand" href="/en"><svg viewBox="0 0 9 9">
<use href="#g"></use></svg></a><nav><a href="/menu">Menu</a></nav></header>
<h1>Brand</h1></body></html>` };
  if (u === "/plain") return { type: "text/html", body: `<html lang="en">
<head><title>Plain page</title></head><body><header><a href="/">Home</a>
<a href="/menu">Menu <svg viewBox="0 0 4 4"></svg></a></header>
<h1>Plain</h1></body></html>` };
  if (u === "/bg") return { type: "text/html", body: `<html lang="en">
<head><title>Background page</title><style>
.mark { display:block; width:80px; height:30px;
 background-image:url("/media/mark.png"); }</style></head><body>
<header><a class="brand" href="/"><span class="mark"></span></a></header>
<h1>Bg</h1></body></html>` };
  void base;
  return { type: "text/html", status: 404, body: "<h1>Not found</h1>" };
}

/** Serves the test site on 127.0.0.1, on a port the system picks. */
export async function serve(): Promise<Site> {
  const seen = { ua: [] as string[], cookies: [] as string[], posts: 0 };
  const server = createServer((req, res) => {
    const r = route(req, seen, () => "");
    setTimeout(() => {
      res.writeHead(r.status ?? 200, { "content-type": r.type,
        ...(r.headers ?? {}) });
      res.end(r.body);
    }, r.wait ?? 0);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}`, host: "127.0.0.1", server, seen,
    close: () => new Promise((ok) => { server.closeAllConnections();
      server.close(() => ok()); }) };
}

export const files = () => marketingMemoryFiles(clock);
