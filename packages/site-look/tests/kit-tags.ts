// A small site with tags, served from the test itself: the vendors'
// paths are on this host, so that nothing leaves the machine. Pages:
// a leaky one (a hit before any choice, one after reject), a clean
// one, an Arabic banner, and tags with no banner.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { Rule } from "../src/tags-rules";

const H = /^127\.0\.0\.1$/;
export const LOCAL_RULES: Rule[] = [
  { vendor: "meta", kind: "script", host: H, path: /\/fbevents\.js$/,
    idFields: [] },
  { vendor: "meta", kind: "event", host: H, path: /^\/tr$/,
    idFields: ["id"], eventField: "ev" },
  { vendor: "google", kind: "script", host: H, path: /\/gtag\/js$/,
    idFields: ["id"] },
  { vendor: "google", kind: "event", host: H, path: /^\/g\/collect$/,
    idFields: ["tid"], eventField: "en" },
  { vendor: "tiktok", kind: "event", host: H, path: /^\/api\/v2\/pixel$/,
    idFields: ["pixel_code"], eventField: "event" },
  { vendor: "snapchat", kind: "event", host: H, path: /^\/p$/,
    idFields: ["pid"], eventField: "ev" },
];

const ping = (p: string) => `new Image().src="${p}"`;

const banner = (acc: string, rej: string, man: string, onAcc: string,
  onRej: string) => `<div id="cookie-banner" role="dialog"
 style="position:fixed;bottom:0;left:0;background:#fff;padding:12px">
<p>We use cookies.</p><button id="a">${acc}</button>
<button id="r">${rej}</button><button id="m">${man}</button></div>
<script>document.getElementById("a").onclick=function(){${onAcc};
document.getElementById("cookie-banner").remove()};
document.getElementById("r").onclick=function(){${onRej};
document.getElementById("cookie-banner").remove()};</script>`;

const page = (body: string, head = "") => `<!doctype html><html lang="en">
<head><title>Shop</title>${head}</head><body><h1>Shop</h1>${body}
</body></html>`;

const PAGES: Record<string, string> = {
  "/leaky": page(banner("Accept all", "Reject all", "Manage settings",
    `${ping("/tr?id=111&ev=Purchase")};${ping("/p?pid=snap-9&ev=PAGE_VIEW")}`,
    ping("/g/collect?tid=G-AAAA&en=page_view&gcs=G111")),
  `<script src="/gtag/js?id=G-AAAA"></script><script>
window.dataLayer=[];function gtag(){dataLayer.push(arguments)}
${ping("/tr?id=111&ev=PageView")}</script>`),
  "/clean": page(banner("Accept all", "Reject all", "Manage settings",
    `${ping("/tr?id=222&ev=PageView")};${ping(
      "/api/v2/pixel?pixel_code=TT1&event=Pageview")}`, "void 0"),
  `<script>window.dataLayer=[];function gtag(){dataLayer.push(arguments)}
gtag("consent","default",{ad_storage:"denied",analytics_storage:"denied"})
</script>`),
  "/ar": page(banner("قبول الكل", "رفض الكل", "إعدادات",
    ping("/tr?id=333&ev=PageView"), "void 0")),
  "/nobanner": page("<p>No banner here.</p>",
    `<script>window.fbq=function(){};${ping("/tr?id=444&ev=PageView")}
</script>`),
  "/onlyaccept": page(banner("OK", "Customise", "Preferences",
    ping("/tr?id=555&ev=PageView"), "void 0")),
};

export type TagSite = { url: string; host: string;
  paths: string[]; close(): Promise<void> };

/** Serves the tag site on 127.0.0.1; `paths` lists what was asked. */
export async function serveTags(): Promise<TagSite> {
  const paths: string[] = [];
  const server = createServer((req, res) => {
    const u = req.url ?? "/";
    paths.push(u);
    const key = u.split("?")[0]!;
    const body = PAGES[key];
    if (body !== undefined) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(body);
    } else if (/\.js$|\/js$/.test(key)) {
      res.writeHead(200, { "content-type": "text/javascript" });
      res.end("");
    } else {
      res.writeHead(200, { "content-type": "image/gif" });
      res.end();
    }
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}`, host: "127.0.0.1", paths,
    close: () => new Promise((ok) => { server.closeAllConnections();
      server.close(() => ok()); }) };
}
