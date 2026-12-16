// One Nano Banana 3 edit call for a hero slot, through the relay.
// node --import tsx tools/hero.mjs <slot> where slot is wide-en,
// wide-ar or phone. References: beauty, depth, mask, r1.jpg.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from
  "node:fs";
import { execFileSync } from "node:child_process";
import { fetchHttp, withTimeout } from
  "../../packages/media-gen/src/http.ts";
import { nb3Body } from
  "../../packages/media-gen/src/google-current-image.ts";
import { createInteraction, findContent, usageCost } from
  "../../packages/media-gen/src/google-common.ts";
import { GOOGLE_CURRENT_PRICES } from
  "../../packages/media-gen/src/prices-google-current.ts";

const SLOTS = {
  "wide-en": { dir: "wide", head: "### B1 prompt, verbatim (wide English)",
    ratio: "16:9" },
  "wide-ar": { dir: "wide-ar", head: "### B1 prompt, verbatim (wide Arabic)",
    ratio: "16:9" },
  phone: { dir: "phone", head: "### B3 prompt, verbatim (phone poster)",
    ratio: "9:16" } };
const slot = SLOTS[process.argv[2]];
const md = readFileSync("PICTURES.md", "utf8").split("\n");
const at = md.findIndex((l) => l.startsWith(slot.head));
const rest = md.slice(at + 1);
const end = rest.findIndex((l, i) => i > 0 && l.startsWith("#"));
const text = rest.slice(0, end < 0 ? undefined : end)
  .filter((l) => l.startsWith(">")).map((l) => l.slice(2)).join(" ")
  .replace(/ +/g, " ").trim();

function jpeg(file) {
  const out = `/tmp/ref-${process.pid}-${Math.random()}.jpg`;
  execFileSync("python3", ["-c", `
from PIL import Image
im = Image.open("${file}")
if im.mode in ("I;16", "I", "F"):
    import numpy as np
    a = np.array(im).astype("float64")
    a = (a - a.min()) / (a.max() - a.min() + 1e-9)
    im = Image.fromarray((a * 255).astype("uint8"))
im.convert("RGB").save("${out}", quality=90)`]);
  return { mime: "image/jpeg", data: readFileSync(out).toString("base64"),
    role: "ref" };
}
const refs = [jpeg(`passes/${slot.dir}/beauty.png`),
  jpeg(`passes/${slot.dir}/depth.png`),
  jpeg(`passes/${slot.dir}/mask-half.png`), jpeg("concepts/r1.jpg")];
const c = { client: "site-v3", key: "dummy", timeoutMs: 300000,
  http: withTimeout(fetchHttp, 300000), relay:
  "https://mf-gemini-relay.mubinflow.workers.dev", references: refs,
  filmDelivery: "inline", sleep: async () => {}, ceilings: {} };
const body = nb3Body({ prompt: text, ratio: slot.ratio, tier: "2K",
  thinking: "medium", mime: "image/png", refs });
const got = await createInteraction(c, body,
  { "api-revision": "2026-05-20" });
if (!got.ok) { console.log("FAILED", JSON.stringify(got).slice(0, 400));
  process.exit(1); }
const R = (k) => GOOGLE_CURRENT_PRICES.rows[`nano-banana-3:${k}`].micros;
const cost = usageCost(got.json, { input: R("in"), media: R("out-image"),
  text: R("out-text") }, "image");
const img = findContent(got.json, "image");
if (!img?.data) { console.log("NO PICTURE", got.json.status,
  JSON.stringify(got.json.errors ?? "").slice(0, 300), "cost", cost);
  process.exit(1); }
mkdirSync("concepts", { recursive: true });
const ext = img.mime_type === "image/jpeg" ? "jpg" : "png";
const name = `concepts/hero-${process.argv[2]}.${ext}`;
writeFileSync(name, Buffer.from(img.data, "base64"));
console.log(name, "cost micros", cost);
appendFileSync("SPEND.md", `| picture hero-${process.argv[2]} (nb3 2K) | `
  + `12-16 | 1 call | ${cost === null ? "unknown" : cost / 1e6} |\n`);
