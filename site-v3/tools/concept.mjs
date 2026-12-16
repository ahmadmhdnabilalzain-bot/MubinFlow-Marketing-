// One Nano Banana 3 call for a landing concept (PICTURES.md section D),
// with the two cropped style references. From site-v3, with
// NODE_USE_ENV_PROXY=1:  node --import tsx tools/concept.mjs <d2|d3|d4|d5>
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

const id = (process.argv[2] || "").toUpperCase();
if (!/^D[2-5]$/.test(id)) throw new Error("concept: d2, d3, d4 or d5");
const md = readFileSync("PICTURES.md", "utf8").split("\n");
const at = md.findIndex((l) => l.startsWith(`Prompt, verbatim (${id}):`));
if (at < 0) throw new Error(`no prompt for ${id}`);
const text = [];
for (let i = at + 1; md[i]?.startsWith(">"); i++) text.push(md[i].slice(2));
const prompt = text.join(" ").replace(/ +/g, " ").trim();

const ref = (f) => ({ mime: "image/jpeg", role: "ref", data:
  readFileSync(`reviews/picture-media/${f}`).toString("base64") });
const refs = [ref("style-lattice.jpg"), ref("style-ribbon.jpg")];
const c = { client: "site-v3", key: "dummy", timeoutMs: 300000,
  http: withTimeout(fetchHttp, 300000), relay:
  "https://mf-gemini-relay.mubinflow.workers.dev", references: refs,
  filmDelivery: "inline", sleep: async () => {}, ceilings: {} };
const body = nb3Body({ prompt, ratio: "16:9", tier: "2K",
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
const out = `concepts/concept-${id.toLowerCase()}.${ext}`;
writeFileSync(out, Buffer.from(img.data, "base64"));
console.log(out, "cost micros", cost);
appendFileSync("SPEND.md", `| picture concept ${id} (nb3 2K) | 12-16 | `
  + `1 call | ${cost === null ? "unknown" : cost / 1e6} |\n`);
