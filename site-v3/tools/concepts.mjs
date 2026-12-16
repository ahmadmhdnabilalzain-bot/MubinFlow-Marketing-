// One Nano Banana 3 call for a concept, through the Gemini relay.
// node --import tsx tools/concepts.mjs a1
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from
  "node:fs";
import { fetchHttp, withTimeout } from
  "../../packages/media-gen/src/http.ts";
import { nb3Body } from
  "../../packages/media-gen/src/google-current-image.ts";
import { createInteraction, findContent, usageCost } from
  "../../packages/media-gen/src/google-common.ts";
import { GOOGLE_CURRENT_PRICES } from
  "../../packages/media-gen/src/prices-google-current.ts";

const id = process.argv[2].toUpperCase();
const md = readFileSync("PICTURES.md", "utf8").split("\n");
const at = md.findIndex((l) => l.startsWith(`### ${id}:`));
const end = md.slice(at + 1).findIndex((l) => l.startsWith("### "));
const lines = md.slice(at + 1, end < 0 ? undefined : at + 1 + end)
  .filter((l) => l.startsWith(">")).map((l) => l.slice(2));
const text = lines.join(" ").replace(/ +/g, " ").trim();
const c = { client: "site-v3", key: "dummy", timeoutMs: 300000,
  http: withTimeout(fetchHttp, 300000), relay:
  "https://mf-gemini-relay.mubinflow.workers.dev", references: [],
  filmDelivery: "inline", sleep: async () => {}, ceilings: {} };
const body = nb3Body({ prompt: text, ratio: "16:9", tier: "2K", refs: [] });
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
writeFileSync(`concepts/${id.toLowerCase()}.${ext}`,
  Buffer.from(img.data, "base64"));
console.log(id, ext, "cost micros", cost, "usage",
  JSON.stringify(got.json.usage ?? {}).slice(0, 200));
appendFileSync("SPEND.md", `| picture ${id.toLowerCase()} (nb3 2K) | `
  + `12-16 | 1 call | ${cost === null ? "unknown" : cost / 1e6} |\n`);
