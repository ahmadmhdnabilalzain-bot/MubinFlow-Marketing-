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

/** A profile page with a close-able prompt, a list of posts further
 * down, and links a glance must never follow. */
const PROFILE = `<!doctype html><html lang="ar"><head>
<title>Sand Cafe (@sandcafe)</title><style>body{margin:0;height:3000px}
#ask{position:fixed;top:100px;left:100px;width:500px;background:#eee;
padding:20px}</style></head><body>
<h1>Sand Cafe</h1><p>Coffee by the sea. 12.4K followers</p>
<a href="/p/post-1">First post</a>
<div id="ask" role="dialog"><p>Sign up to see more</p>
<button id="join">Join now</button><button id="x" aria-label="Close">
</button></div>
<script>document.getElementById("x").addEventListener("click",()=>
document.getElementById("ask").remove());
document.getElementById("join").addEventListener("click",()=>
{document.title="JOINED"});</script>
<p style="margin-top:2500px">Far down the page</p></body></html>`;

/** Banners: one with a refusal worded as "Only necessary", one that
 * offers an accept and a settings link and no refusal. Each accept
 * reports itself to the server, so a test sees if it was pressed. */
const BANNER = (buttons: string) => `<!doctype html><html lang="en"><head>
<title>Banner</title>${"<meta name=viewport content=width=device-width>"}
<style>body{margin:0}#cookie-banner{position:fixed;bottom:0;left:0;right:0;
background:#eee;padding:12px;height:70px}.band{height:1400px;padding:30px}
</style></head><body><section class="band"><h1>Banner page</h1>
<p>${"Some plain words here. ".repeat(10)}</p>
<a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a></section>
<div id="cookie-banner"><span>We use cookies</span>${buttons}</div>
<script>document.querySelectorAll("#cookie-banner button").forEach((b)=>
b.addEventListener("click",()=>{ if (/accept/i.test(b.textContent))
new Image().src="/accepted"; else if (/necessary/i.test(b.textContent))
document.getElementById("cookie-banner").remove(); }));</script></body></html>`;

const LATE_BANNER = `<!doctype html><html lang="en"><head><title>LB</title>
<meta name=viewport content=width=device-width></head><body>
<h1>Late banner</h1><p>${"Plain words here. ".repeat(12)}</p>
<a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a>
<script>setTimeout(()=>{ const d=document.createElement("div");
d.id="cookie-banner"; d.style.cssText="position:fixed;bottom:0;left:0;"
+"right:0;height:70px;background:#eee";
d.innerHTML="We use cookies <button>Aceitar todos</button>"
+"<button>Rejeitar todos</button>";
d.querySelectorAll("button")[1].onclick=()=>d.remove();
document.body.appendChild(d);},2200);</script></body></html>`;

/** A page 20000px tall, a page that fills in after 15 seconds, and a
 * page with a video the capture may be told not to load. */
const TALL = `<!doctype html><html lang="en"><head><title>Tall</title>${
  "<meta name=viewport content=width=device-width>"}<style>body{margin:0}
.b{height:2000px;padding:30px}</style></head><body>${
  Array.from({ length: 10 }, (_, i) => `<section class="b"><h2>Part ${i}
</h2><p>${"Words in the part. ".repeat(8)}</p><a href="/a">A</a>
<a href="/b">B</a> <a href="/c">C</a></section>`).join("")}</body></html>`;
const SLOW = `<!doctype html><html lang="en"><head><title>Slow</title>${
  "<meta name=viewport content=width=device-width>"}</head><body>
<div id="r">Loading</div><script>setTimeout(()=>{
document.getElementById("r").innerHTML="<h1>Slow page</h1><p>"
+"Real words arrive after a long wait. ".repeat(10)+"</p>"
+"<a href=/a>A</a> <a href=/b>B</a> <a href=/c>C</a>";},15000);
</script></body></html>`;
const VIDEO = `<!doctype html><html lang="en"><head><title>Video</title>${
  "<meta name=viewport content=width=device-width>"}</head><body>
<h1>Heavy page</h1><p>${"Words under a big video. ".repeat(12)}</p>
<a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a>
<video src="/big.mp4" autoplay muted loop width="300"></video>
<img src="/big.png" alt="big" width="100"></body></html>`;

const BOT = `<!doctype html><html lang="en"><head>
<title>One moment, please...</title></head><body><p>Please wait while
your request is being verified</p></body></html>`;

const HANG = `<!doctype html><html lang="en"><head><title>Hang</title>
</head><body><h1>Hung picture</h1><p>${"Words above a stuck picture. "
  .repeat(12)}</p><a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a>
<img src="/hang.png" alt="never comes"></body></html>`;

const VP = '<meta name="viewport" content="width=device-width">';

/** Pages that gave the capture trouble: a loader that stays, a page
 * that scrolls one inner box, a page that fills in late, and a page
 * with an Arabic twin. */
const LOADER = `<!doctype html><html lang="en"><head><title>Wait</title>${VP}
<style>body{margin:0}.loader{position:fixed;inset:0;background:#fff}
.spin{width:40px;height:40px;margin:300px auto;border:4px solid #0aa;
border-radius:50%}</style></head><body><div class="loader"><div class="spin">
</div></div></body></html>`;
const INNER = `<!doctype html><html lang="en"><head><title>Inner</title>${VP}
<style>html,body{height:100%;margin:0;overflow:hidden}
#app{height:100%;overflow-y:auto}.blk{height:900px;padding:30px}
</style></head><body><div id="app"><div class="blk"><h1>First block</h1>
<p>${"Words in the first block. ".repeat(12)}</p>
<a href="/a">A</a> <a href="/b">B</a> <a href="/c">C</a></div>
<div class="blk" style="background:#eee"><h2>Second</h2></div>
<div class="blk"><h2>Third</h2></div></div></body></html>`;
const LATE = `<!doctype html><html lang="en"><head><title>Late</title>${VP}
</head><body><div id="r">Loading</div><script>setTimeout(()=>{
document.getElementById("r").innerHTML="<h1>Late page</h1><p>"
+"Real words arrive after a short wait. ".repeat(10)+"</p>"
+"<a href=/a>A</a> <a href=/b>B</a> <a href=/c>C</a>";},1500);
</script></body></html>`;
/** A phone page with a swipe strip of three tier cards (scroll-snap),
 * a closed receipt (details), a closed menu (aria-expanded), a sticky
 * bar, and tall bands so it takes several screens. */
const SET = `<!doctype html><html lang="en"><head><title>Plan</title>${VP}
<style>body{margin:0;font-family:Arial}.band{height:700px;padding:20px}
.strip{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;
padding:0 20px}.card{flex:0 0 300px;height:220px;scroll-snap-align:start;
color:#fff;font-size:28px;padding:16px;box-sizing:border-box}
.bar{position:sticky;top:0;background:#123;color:#fff;padding:12px}
#more{display:none;background:#fe9;padding:20px}#more.on{display:block}
details[open]>div{height:260px;background:#cfc}</style></head><body>
<div class="bar">Sticky bar</div>
<section class="band"><h1>Plans</h1>
<div class="strip" id="tiers"><div class="card" style="background:#a33">
First tier</div><div class="card" style="background:#3a3">Middle tier
</div><div class="card" style="background:#33a">Last tier</div></div></section>
<section class="band"><h2>Receipt</h2><details><summary>Receipt</summary>
<div>Line items inside the fold</div></details>
<button id="menu" aria-expanded="false">More</button>
<div id="more">Opened by the button</div></section>
<section class="band"><h2>End</h2></section>
<script>const mark=(n)=>{new Image().src="/mark/"+n};
document.querySelector("details").addEventListener("toggle",e=>
mark("receipt-"+(e.target.open?"open":"closed")));
document.getElementById("menu").addEventListener("click",e=>{
const b=e.currentTarget,on=b.getAttribute("aria-expanded")!=="true";
b.setAttribute("aria-expanded",String(on));mark("menu-"+(on?"open":"closed"));
document.getElementById("more").classList.toggle("on",on);});</script>
</body></html>`;
const PLAIN = `<!doctype html><html lang="en"><head><title>Plain</title>${VP}
<style>body{margin:0}.band{height:1000px;padding:20px}</style></head><body>
<section class="band"><h1>No strip, no fold</h1></section>
<section class="band"><h2>Two screens at least</h2></section></body></html>`;
const twin = (lang: string, other: string, label: string) =>
  `<!doctype html><html lang="${lang}"><head><title>${lang}</title>${VP}
<link rel="alternate" hreflang="${other}" href="/${other}">
</head><body><h1>${lang} page</h1><p>${"Some words here. ".repeat(12)}</p>
<a href="/${other}">${label}</a> <a href="/a">A</a> <a href="/b">B</a>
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
    if (u === "/banner-necessary") return send("text/html", BANNER(
      "<button>Accept all</button><button>Only necessary</button>"));
    if (u === "/banner-accept") return send("text/html", BANNER(
      "<button>Accept all</button><button>Manage preferences</button>"));
    if (u === "/banner-late") return send("text/html", LATE_BANNER);
    if (u === "/banner-cmp") return send("text/html", BANNER(
      "<button>Accept all</button><button id=\"onetrust-reject-all-handler\">"
      + "Use no cookies</button>"));
    if (u === "/accepted") return send("image/png", PNG);
    if (u === "/hang") return send("text/html", HANG);
    if (u === "/hang.png") return undefined;
    if (u === "/bot") return send("text/html", BOT);
    if (u === "/tall") return send("text/html", TALL);
    if (u === "/slow") return send("text/html", SLOW);
    if (u === "/video") return send("text/html", VIDEO);
    if (u === "/big.png") return send("image/png",
      Buffer.concat([PNG, Buffer.alloc(3e6)]));
    if (u === "/huge") return send("text/html", `<html><body><h1>Huge</h1>
<p>${"Words above a very heavy picture. ".repeat(12)}</p><a href="/a">A</a>
<a href="/b">B</a> <a href="/c">C</a><img src="/huge.png" width="50"></body>
</html>`);
    if (u === "/huge.png") return send("image/png",
      Buffer.concat([PNG, Buffer.alloc(70e6)]));
    if (u === "/big.mp4") return send("video/mp4", Buffer.alloc(3e6));
    if (u === "/purple") return send("text/html", PURPLE);
    if (u === "/loader") return send("text/html", LOADER);
    if (u === "/inner") return send("text/html", INNER);
    if (u.startsWith("/mark/")) return send("image/png", PNG);
    if (u === "/set") return send("text/html", SET);
    if (u === "/plain") return send("text/html", PLAIN);
    if (u === "/late") return send("text/html", LATE);
    if (u === "/en") return send("text/html", twin("en", "ar", "العربية"));
    if (u === "/ar") return send("text/html", twin("ar", "en", "English"));
    if (u === "/pic.png") return send("image/png", PNG);
    if (u === "/robots.txt") return send("text/plain",
      "User-agent: *\nDisallow: /secret");
    if (u === "/secret/profile") return send("text/html", PROFILE);
    if (u === "/secret/walled") return send("text/html", `<html><body>
<h1>Sand Cafe</h1><form><input type=password name=p>
<button>Log in</button></form></body></html>`);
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
