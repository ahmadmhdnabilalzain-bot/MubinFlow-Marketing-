// Live run: one nano-banana-3 call on /interactions, one on
// :generateContent, both through gatedFetch in job INT-meter-ix.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  gatedFetch, readUsageRaw, withUsage, writeCap,
} from "../../../tools/lib/usage.mjs";

// node's own fetch fails on this sandbox's proxy for a large answer
// (undici assert in Parser.finish); with MF_CURL=1 the transport is
// curl, which the proxy serves. gatedFetch is still the caller.
if (process.env.MF_CURL) {
  globalThis.fetch = async (url, init = {}) => {
    const hdr = Object.entries(init.headers ?? {}).flatMap(([k, v]) =>
      ["-H", `${k}: ${v}`]);
    const out = execFileSync("curl", ["-s", "-i", "-X", init.method,
      ...hdr, "--data-binary", "@-", String(url)], { input: init.body,
      maxBuffer: 64e6 });
    let at = out.indexOf("\r\n\r\n"); // skip the proxy's own head
    while (out.subarray(at + 4, at + 9).toString() === "HTTP/") {
      at = out.indexOf("\r\n\r\n", at + 4);
    }
    const start = out.lastIndexOf("HTTP/", at);
    const head = out.subarray(start, at).toString().split("\r\n");
    const status = Number(head[0].split(" ")[1]);
    const headers = Object.fromEntries(head.slice(1).map((l) =>
      [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 2)]));
    return new Response(out.subarray(at + 4), { status, headers });
  };
}
const OUT = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(OUT, "jobs");
const dir = path.join(root, "internal", "INT-meter-ix");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 2);
const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/";
const PROMPT = "A still life: a blue ceramic jug, three lemons and a "
  + "folded linen cloth on a wooden table, soft window light. No "
  + "people, no text.";
const ctx = { job: "INT-meter-ix", root, role: "ai-visibility" };
const post = (url, body, hdr = {}) => withUsage({ ...ctx, step: "live" },
  () => gatedFetch(url, { method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json", ...hdr } }));

const only = process.argv[2]; // "gc" runs :generateContent alone
if (only !== "gc") {
const a = await post(`${RELAY}interactions`, { model:
  "gemini-nano-banana-3", input: [{ type: "text", text: PROMPT }],
response_format: { type: "image", image_size: "1K" },
generation_config: { thinking_level: "minimal" }, store: false,
stream: false, background: false }, { "api-revision": "2026-05-20" });
const aj = await a.json();
console.log("interactions", a.status, aj.status, aj.usage);
}
const b = await post(`${RELAY}models/gemini-nano-banana-3:generateContent`,
  { contents: [{ parts: [{ text: PROMPT }] }], generationConfig: {
    responseModalities: ["IMAGE"], imageConfig: { imageSize: "1K" } } });
const bj = await b.json();
console.log("generateContent", b.status, bj.usageMetadata ?? bj.error);
fs.writeFileSync(path.join(OUT, "usage.jsonl"), readUsageRaw(dir)
  .map((l) => JSON.stringify(l)).join("\n") + "\n");
