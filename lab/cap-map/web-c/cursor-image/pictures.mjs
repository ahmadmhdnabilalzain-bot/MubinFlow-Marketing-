// Four generated product pictures for a UAE shop, made through our typed
// fal path (planFalOp, runFalOp). Spend is filed in spend.txt. Run:
// NODE_USE_ENV_PROXY=1 node --import tsx \
//   lab/cap-map/web-c/cursor-image/pictures.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../../../", import.meta.url));
const out = path.join(root, "lab/cap-map/web-c/cursor-image");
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
const tail = " Studio product photograph on a plain warm backdrop, soft "
  + "daylight, sharp, no text, no letters, no logos, no people.";
const shots = [
  ["oud", "A cut-glass bottle of oud perfume with a brass cap beside a "
    + "small wooden box of oud chips, rich amber tones." + tail],
  ["dallah", "A polished brass Arabic coffee dallah with two small "
    + "handleless cups and a dish of dates on a woven mat." + tail],
  ["dates", "An open gift box of Medjool dates with pistachios and "
    + "saffron threads, deep green and gold packaging." + tail],
  ["abaya", "A neatly folded black abaya with gold embroidery cuffs on a "
    + "stone shelf next to a small potted jasmine." + tail],
];
const m = await import(`${root}packages/media-gen/src/index.ts`);
const log = [];
for (const [name, prompt] of shots) {
  const file = path.join(out, "pictures", `${name}.png`);
  if (fs.existsSync(file)) { log.push(`${name}: reused`); continue; }
  const op = m.planFalOp("nano_banana_3", "generate", { prompt,
    aspect_ratio: "1:1", resolution: "1K", num_images: 1 },
  { check: { notes: [], sections: ["look"] }, facts: {} });
  if (op.ok === false) { log.push(`${name}: plan refused ${op.message}`);
    continue; }
  const c = { planId: "cap-cursor-image-pictures", client: "cap-map",
    key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "inline",
    ceilings: {}, references: [], checklist: GUIDE,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  const got = await m.runFalOp(c, op);
  if (!got.ok) { log.push(`${name}: ${got.message}`); continue; }
  fs.writeFileSync(file, Buffer.from(got.files[0]));
  log.push(`${name}: nano_banana_3 generate, one 1K picture, USD ${
    (op.cost / 1e6).toFixed(4)} (planned price), fal id ${got.id}`);
}
fs.appendFileSync(path.join(out, "spend.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
