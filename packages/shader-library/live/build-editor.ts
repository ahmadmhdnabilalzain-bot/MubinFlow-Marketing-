// Builds the editor into one html file.
//   npx tsx live/build-editor.ts <out.html>
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const CSS = `:root{color-scheme:dark;--bg:#101216;--pn:#181b21;--ln:#2a2f38;
--tx:#e8ebf0;--mu:#8b93a1;--ac:#7d8cff}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);
font:14px/1.4 system-ui,sans-serif;height:100vh;display:grid;
grid-template-columns:240px 1fr 320px;gap:12px;padding:12px}
aside,main{background:var(--pn);border:1px solid var(--ln);
border-radius:12px;overflow:auto;min-height:0}
#list{display:flex;flex-direction:column;padding:8px}
#list button{all:unset;cursor:pointer;padding:6px 8px;border-radius:6px;
color:var(--mu)}#list button:hover{background:var(--ln);color:var(--tx)}
main{position:relative;overflow:hidden}
#stage{width:100%;height:100%;display:block}
#bar{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);
display:flex;gap:6px;background:#000a;padding:6px;border-radius:999px;
backdrop-filter:blur(8px)}
#bar button{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;
background:var(--ln)}#bar button:hover{background:var(--ac)}
#panel{padding:12px}h1{font-size:16px;margin:0}h3{margin:16px 0 6px;
font-size:12px;text-transform:uppercase;color:var(--mu)}
#about{color:var(--mu);margin:4px 0 0}
.ctl{display:grid;grid-template-columns:1fr 1fr 44px;gap:8px;
align-items:center;margin:4px 0}.ctl span{color:var(--mu)}
.ctl output{text-align:right;font-variant-numeric:tabular-nums}
.ctl input[type=color]{width:100%;height:24px;border:0;padding:0}
#dialog{position:fixed;inset:0;background:#000a;display:grid;
place-items:center}#dialog[hidden]{display:none}
#dialog div{background:var(--pn);padding:16px;border-radius:12px;
width:min(720px,92vw)}#code{width:100%;height:50vh;background:#0a0b0e;
color:var(--tx);border:1px solid var(--ln);font:12px monospace}
@media(max-width:900px){body{grid-template-columns:1fr;height:auto}}`;

const out = process.argv[2] ?? "editor.html";
const js = (await build({ entryPoints: [path.join(here,
  "../src/looks/editor.ts")], bundle: true, write: false, format: "iife",
  platform: "browser", alias: { "@payroll/marketing-site-shaders":
    path.join(here, "shim.ts") } })).outputFiles[0]!.text;
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, `<!doctype html><html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport"
content="width=device-width,initial-scale=1"><title>Shader looks</title>
<style>${CSS}</style></head><body>
<aside id="list"></aside>
<main><canvas id="stage"></canvas><div id="bar">
<button id="copyprompt">Copy prompt</button>
<button id="export-html">HTML</button>
<button id="export-react">React</button>
<button id="export-svelte">Svelte</button></div></main>
<aside id="panel"><h1 id="title"></h1><p id="about"></p>
<div id="controls"></div></aside>
<div id="dialog" hidden><div><p id="codefile"></p>
<textarea id="code" readonly></textarea>
<button id="closedialog">Close</button></div></div>
<script>${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
console.log("wrote", out);
