// Live proof for cap-effects-stylise: one UAE shop photo made through
// our typed fal path (planFalEndpoint, runFalOp; metered), then the five
// stylise effects run on it. Run:
// NODE_USE_ENV_PROXY=1 node --import tsx \
//   lab/cap-map/web-a/cap-effects-stylise/prove.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/web-a/cap-effects-stylise");
const srcFile = path.join(out, "source.png");
const log = [];
const note = (s) => { log.push(s); console.log(s); };

const GUIDE = ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
  "docs/standards/ui-bans-3.md"];
const http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body });
  const h = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};

async function makePhoto() {
  if (fs.existsSync(srcFile)) { note("source: reused source.png"); return; }
  const m = await import(`${root}packages/media-gen/src/index.ts`);
  const prompt = "Front of a small family spice and dates shop in the old "
    + "souk of Deira, Dubai: wooden shelves of glass jars, open sacks of "
    + "saffron, cardamom and dates, brass scales, strings of dried limes, "
    + "warm afternoon light through an awning, nobody in frame. Real "
    + "photograph, sharp, no text, no letters, no logos.";
  const op = m.planFalOp("nano_banana_3", "generate", { prompt,
    aspect_ratio: "4:5", resolution: "1K", num_images: 1 },
  { check: { notes: [], sections: ["look"] }, facts: {} });
  if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
  const c = { planId: "cap-effects-stylise-source", client: "cap-map",
    key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "inline",
    ceilings: {}, references: [], checklist: GUIDE,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  const got = await m.runFalOp(c, op);
  if (!got.ok) throw new Error(got.message);
  fs.writeFileSync(srcFile, Buffer.from(got.files[0]));
  note(`spend: nano_banana_3 generate, one 1K picture, USD ${
    (op.cost / 1e6).toFixed(4)} (planned price), fal id ${got.id}`);
  fs.writeFileSync(path.join(out, "spend.txt"), `${log.at(-1)}\n`);
}

function readRaster(file, width) {
  const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams",
    "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0",
    file]).toString().trim().split(",").map(Number);
  const h = Math.round(probe[1] * width / probe[0]);
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf",
    `scale=${width}:${h}`, "-f", "rawvideo", "-pix_fmt", "rgba", "-"],
  { maxBuffer: 1 << 28 });
  return { width, height: h, rgba: new Uint8Array(raw) };
}

const diff = (a, b) => {
  let s = 0, n = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    for (let c = 0; c < 3; c++) { s += Math.abs(a.data[i + c]
      - b.data[i + c]); n++; }
  }
  return s / n;
};

await makePhoto();
const ie = await import(`${root}packages/image-effects/src/index.ts`);
const st = await import(`${root}packages/effects-stylise/src/index.ts`);
const pic = readRaster(srcFile, 640);
const src = ie.marketingFromRgba8(pic.width, pic.height, pic.rgba);
note(`source: ${src.width}x${src.height}`);
const RUNS = [
  ["guilloche", {}],
  ["recursive-grid", { detail: 0.05 }],
  ["mondrian", { blocks: 26, minSide: 48 }],
  ["tracking", { count: 7, labels: ["JARS", "SAFFRON", "DATES", "SCALES",
    "LIMES", "SACK", "SHELF"], coverage: 0.2 }],
  ["pixel-stretch", { direction: "right" }],
];
const made = [];
for (const [id, opts] of RUNS) {
  const t0 = Date.now();
  const got = st.stylise(id, src, opts);
  fs.writeFileSync(path.join(out, `${id}.png`), ie.marketingPng(got.raster));
  fs.writeFileSync(path.join(out, `${id}.svg`), got.svg);
  const d = diff(got.raster, src);
  made.push({ id, raster: got.raster });
  note(`${id}: ${got.raster.width}x${got.raster.height}, ${
    Date.now() - t0} ms, from source ${d.toFixed(4)}, ${
    JSON.stringify(got.info)}`);
}
let bad = 0;
for (const a of made) {
  if (diff(a.raster, src) < 0.02) { bad++; note(`FAIL ${a.id} too near source`); }
  for (const b of made) {
    if (a.id < b.id && diff(a.raster, b.raster) < 0.02) {
      bad++; note(`FAIL ${a.id} and ${b.id} too alike`);
    }
  }
}
note(bad ? `RESULT: ${bad} checks failed` : "RESULT: five stills, each "
  + "different from the source and from each other (mean abs diff >= 0.02)");
fs.writeFileSync(path.join(out, "run.txt"), log.join("\n") + "\n");
process.exit(bad ? 1 : 0);
