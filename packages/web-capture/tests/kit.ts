// A small site served from the test itself: a page with a fixed
// header, a lazy picture, bands, a cookie banner; a page behind a
// sign-in; a robots file.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUl"
  + "EQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");

const HOME = (banner: boolean) => `<!doctype html><html lang="en"><head>
<title>Sand Cafe</title><meta name="description" content="Coffee by sea">
<meta property="og:image" content="/pic.png">
<link rel="icon" href="/pic.png">
<script type="application/ld+json">{"@type":"CafeOrCoffeeShop"}</script>
<style>body{margin:0;font-family:Arial,sans-serif;background:#fff;
color:#222}
h1,h2{font-family:Georgia,serif}
header{position:fixed;top:0;left:0;right:0;height:60px;background:#123456;
color:#fff}
header a{color:#fff;margin:20px}
.hero{margin-top:60px;height:500px;background:#0a3d62;color:#fff;
padding:40px}
.btn{display:inline-block;background:#e55039;color:#fff;padding:12px 24px;
border-radius:24px;font-size:18px;font-weight:700;text-decoration:none}
.band{height:700px;padding:40px;background:#f1f2f6}
.band2{height:700px;padding:40px;background:#ffffff}
footer{height:200px;background:#222;color:#ddd;padding:30px}
#lazy{display:block;width:300px;height:200px;background:#ccc}
#cookie-banner{position:fixed;bottom:0;left:0;right:0;background:#eee;
padding:12px;height:70px}
</style></head><body>
<header><a href="/">Sand Cafe</a><a href="/menu">Menu</a></header>
<section class="hero"><h1>Coffee by the sea</h1><p>Roasted daily.</p>
<a class="btn" href="/book">Book a table</a>
<img src="/pic.png" alt="a cup" width="120" height="80"></section>
<section class="band"><h2>Our beans</h2><p>Single origin.</p></section>
<section class="band2"><h2>Visit</h2>
<img id="lazy" alt="the terrace" width="300" height="200">
<p>Open every day.</p></section>
<footer><p>Sand Cafe, Dubai</p><a href="/contact" style="color:#ddd">Contact
</a></footer>
${banner ? `<div id="cookie-banner"><span>We use cookies</span>
<button id="yes">Accept all</button><button id="no">Reject all</button>
</div>` : ""}
<script>
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){
e.target.src="/pic.png";o.disconnect()}})).observe(
document.getElementById("lazy"));
document.getElementById("yes")?.addEventListener("click",()=>{
document.title="ACCEPTED"});
document.getElementById("no")?.addEventListener("click",()=>{
document.getElementById("cookie-banner").remove()});
</script></body></html>`;

/** A page with navy text and a navy band, and a small purple button:
 * the accent is the button's, not the loudest colour of the page. */
const PURPLE = `<!doctype html><html lang="en"><head><title>Dune</title>
<style>body{margin:0;font-family:Arial;color:#102a7a;background:#fff}
.band{height:600px;background:#14307a;color:#fff;padding:30px}
a.plain{color:#102a7a}
button.go{background:#7b2fbf;color:#fff;border:0;padding:10px 20px;
font-size:16px}
</style></head><body><section class="band"><h1>Dune studio</h1>
<p>Design for the desert.</p><a class="plain" href="/a">Work</a>
<a class="plain" href="/b">About</a> <a class="plain" href="/c">Press</a>
<button class="go">Start now</button></section>
<p>Plain text in navy, for a long time. Plain text in navy.</p>
</body></html>`;

export type Site = { url: string; seen: string[]; server: Server;
  close(): Promise<void> };

export async function site(): Promise<Site> {
  const seen: string[] = [];
  const server = createServer((req, res) => {
    const u = req.url ?? "/";
    seen.push(`${req.method} ${u}`);
    const send = (type: string, body: string | Buffer, status = 200,
      h: Record<string, string> = {}) => { res.writeHead(status,
      { "content-type": type, ...h }); res.end(body); };
    if (u === "/") return send("text/html", HOME(false));
    if (u === "/banner") return send("text/html", HOME(true));
    if (u === "/purple") return send("text/html", PURPLE);
    if (u === "/pic.png") return send("image/png", PNG);
    if (u === "/robots.txt") return send("text/plain",
      "User-agent: *\nDisallow: /secret");
    if (u === "/secret") return send("text/html", HOME(false));
    if (u === "/private") return send("text/html", "<h1>No</h1>", 401);
    if (u === "/to-login") return send("text/html", "", 302,
      { location: "/login" });
    if (u === "/login") return send("text/html", `<html><body><form>
<input name=u><input type=password name=p><button>Log in</button></form>
</body></html>`);
    send("text/plain", "not found", 404);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}`, seen, server,
    close: () => new Promise((ok) => { server.closeAllConnections();
      server.close(() => ok()); }) };
}
