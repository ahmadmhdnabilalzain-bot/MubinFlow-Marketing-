// Round 48 RES1: machine Arabic check of every Arabic page of this
// proof site. Serves dist on 127.0.0.1 and runs packages/arabic-check
// on each page, writing checks/arabic/<page>/.
//   node checks/run.mjs            (after `build` and `data`)
// The tool reads el.innerText, which an SVG element lacks, so a page
// with Arabic inside inline SVG crashes it. The served HTML gets a
// one-line shim (innerText = textContent for SVG). Nothing else is
// changed; the sites are not touched. This site sets its Arabic
// numerals in Arabic-Indic digits, so the check is told so.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "dist");
const pages = [["home", "/ar/index.html"], ["404", "/ar/404.html"]];
const shim = "<script>Object.defineProperty(SVGElement.prototype,"
  + "'innerText',{get(){return this.textContent}})</script>";
const mime = { ".html": "text/html;charset=utf-8", ".js": "text/javascript",
  ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml",
  ".json": "application/json", ".glb": "model/gltf-binary" };

function file(url) {
  let f = path.join(root, decodeURIComponent(url.split("?")[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    f = path.join(f, "index.html");
  }
  if (!fs.existsSync(f) && fs.existsSync(f + ".html")) f += ".html";
  return fs.existsSync(f) ? f : null;
}

const server = http.createServer((q, r) => {
  const f = file(q.url);
  if (!f) { r.writeHead(404); return r.end("no"); }
  const type = mime[path.extname(f)] ?? "application/octet-stream";
  r.writeHead(200, { "content-type": type });
  if (path.extname(f) !== ".html") return fs.createReadStream(f).pipe(r);
  r.end(shim + fs.readFileSync(f, "utf8"));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;
const tool = path.resolve(here, "../../arabic-check");
function run(args) {
  return new Promise((ok) => {
    const c = spawn("pnpm", args, { cwd: tool });
    let o = "";
    c.stdout.on("data", (d) => { o += d; });
    c.stderr.on("data", (d) => { o += d; });
    c.on("close", (code) => ok({ code, out: o }));
  });
}
let worst = 0;
for (const [name, url] of pages) {
  const out = path.join(here, "arabic", name);
  fs.rmSync(out, { recursive: true, force: true });
  const r = await run(["-s", "check",
    `http://127.0.0.1:${port}${url}`, "--out", out,
    "--digits", "arabic-indic"]);
  console.log(name, r.out.trim().split("\n").slice(-3).join(" | "));
  worst = Math.max(worst, r.code ?? 1);
}
server.close();
process.exitCode = worst ? 1 : 0;
