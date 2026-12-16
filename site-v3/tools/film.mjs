// A GPU film of the built page (dist/) or a public page.
// node --import tsx tools/film.mjs <out-dir> <w> <h> <secs> <frames>
//   [--url https://...] [--path /ar/]
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { filmSite, fetchHttp } from
  "../../packages/media-gen/src/index.ts";
import { packSite } from
  "../../packages/site-workspace/src/pack-preview.ts";

const [out, w, h, secs, frames, ...rest] = process.argv.slice(2);
const opt = (k) => rest[rest.indexOf(k) + 1];
const url = rest.includes("--url") ? opt("--url") : undefined;
let site;
if (!url) {
  const dir = rest.includes("--dir") ? opt("--dir") : "dist";
  const r = packSite(dir);
  if (!r.ok) throw new Error(r.message);
  site = r.tgz;
}
const ask = { width: +w, height: +h, seconds: +secs, frames: +frames,
  ...(url ? { url } : { site }) };
const t0 = Date.now();
const a = await filmSite(ask, { endpointId: process.env
  .RUNPOD_STUDIO_ENDPOINT_ID || "sehrgcyc3oa5bx", key: "dummy",
http: fetchHttp });
const s = (Date.now() - t0) / 1000;
if (!a.ok) { console.log("FILM FAILED", a.code, a.message); process.exit(1); }
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/film.webm`, a.video);
a.frames.forEach((f, i) => writeFileSync(`${out}/still-${i}.jpg`, f));
writeFileSync(`${out}/film.json`, JSON.stringify({
  gpu: a.gpu,
  renderer: a.renderer.slice(0, 60), seconds: a.seconds, width: +w, height: +h,
  url: url ?? (rest.includes("--dir") ? "dist-ar" : "dist"),
  date: new Date().toISOString() }, null, 2));
appendFileSync("SPEND.md", `| film ${out.split("/").pop()} ${w}x${h} | `
  + `${new Date().toISOString().slice(5, 10)} | ${s.toFixed(0)} s | `
  + `${(s * 0.00031).toFixed(3)} |\n`);
console.log("gpu", a.gpu, a.renderer, `${s}s`, a.video.length, "bytes");
