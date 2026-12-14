// Local preview of dist/. /sign-up and /sign-in answer a stub here;
// on the real domain they belong to the product (not part of this site).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png",
  ".js": "text/javascript", ".xml": "application/xml",
  ".txt": "text/plain" };
const STUB = `<!doctype html><meta charset=utf-8><title>Stub</title>`
  + `<p>Preview stub: this address belongs to the product.</p>`;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; "
  + "img-src 'self' data:; font-src 'self'; connect-src 'self'; "
  + "frame-ancestors 'none'; base-uri 'self'";

http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/sign-up" || p === "/sign-in") {
    res.writeHead(status, { "content-type": TYPES[".html"] });
    return res.end(STUB);
  }
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory())
    f = path.join(f, "index.html");
  let status = 200;
  if (!fs.existsSync(f)) { f = path.join(ROOT, "404.html"); status = 404; }
  const long = p.startsWith("/assets/");
  res.writeHead(status, { "content-type": TYPES[path.extname(f)] ?? "",
    "content-security-policy": CSP,
    "cache-control": long ? "public, max-age=31536000, immutable"
      : "no-cache" });
  fs.createReadStream(f).pipe(res);
}).listen(Number(process.env.PORT ?? 4173), () =>
  console.log("preview on", process.env.PORT ?? 4173));
