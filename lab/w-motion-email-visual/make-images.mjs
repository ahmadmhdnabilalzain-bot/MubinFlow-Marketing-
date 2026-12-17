// Makes the sample pictures for emails and motion (LEDGER 4nv) through
// the metered gateway, Nano Banana 2.1, made-up businesses only.
//   MF_JOBS_ROOT=lab/w-motion-email-visual/jobs NODE_USE_ENV_PROXY=1 \
//   node lab/w-motion-email-visual/make-images.mjs [name ...]
import fs from "node:fs";
import path from "node:path";
import { gatedFetch, jobDir, withUsage, writeCap }
  from "../../tools/lib/usage.mjs";

const ROOT = process.env.MF_JOBS_ROOT ?? "lab/w-motion-email-visual/jobs";
const JOB = "INT-motion-email-visual";
const OUT = "lab/w-motion-email-visual/pics";
const URL = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/interactions";
const NO = " No text, no letters, no logos, no people's faces, no watermark.";
const PICS = {
  "tea-hero": ["3:2", "Editorial photograph of a brass teapot pouring "
    + "amber tea into a small glass on a dark green marble table, warm "
    + "window light from the left, dates and a sprig of mint, shallow "
    + "depth of field, rich deep greens and gold, premium magazine "
    + "style." + NO],
  "tea-pastry": ["4:5", "Overhead photograph of a plate of date and "
    + "pistachio pastries beside a glass of tea on a cream linen cloth, "
    + "soft natural light, warm gold tones." + NO],
  "tea-room": ["4:5", "Interior of an elegant Dubai tea room at golden "
    + "hour, arched windows, deep green velvet seating, brass lamps, "
    + "empty, no people, warm light, editorial photograph." + NO],
  "roast-bg": ["9:16", "Dark moody macro photograph of freshly roasted "
    + "coffee beans spilling in warm side light, deep shadows, copper "
    + "highlights, shallow depth of field, lots of dark negative space "
    + "in the upper half." + NO],
  "roast-wide": ["16:9", "Dark moody photograph of a coffee roaster "
    + "drum and glowing beans in a Dubai roastery, steam, copper and "
    + "amber light, deep shadows, cinematic, no people." + NO],
  "dental-bg": ["9:16", "Calm bright modern dental clinic reception, "
    + "pale stone, soft daylight, a single green plant, minimal, "
    + "lots of clean space, no people." + NO],
};
const want = process.argv.slice(2);
const names = want.length ? want : Object.keys(PICS);
writeCap(jobDir(ROOT, JOB), 100);
fs.mkdirSync(OUT, { recursive: true });
for (const n of names) {
  const [ratio, prompt] = PICS[n];
  const body = { model: "gemini-nano-banana-2.1",
    input: [{ type: "text", text: prompt }],
    response_format: { type: "image", aspect_ratio: ratio,
      image_size: "1K", mime_type: "image/jpeg" },
    generation_config: { thinking_level: "minimal" },
    store: false, stream: false, background: false };
  const r = await withUsage({ job: JOB, step: "sample-pictures",
    role: "social-media-manager", root: ROOT }, () => gatedFetch(URL, {
    method: "POST", headers: { "content-type": "application/json",
      "api-revision": "2026-05-20",
      "user-agent": "mubinflow-marketing-review/1" },
    body: JSON.stringify(body) }));
  const j = await r.json();
  const find = (o) => o && typeof o === "object"
    ? (o.data && /image/.test(o.mime_type ?? "") ? o
      : Object.values(o).map(find).find(Boolean)) : undefined;
  const img = find(j);
  if (!img) { console.log(n, "no picture", r.status,
    JSON.stringify(j).slice(0, 300)); continue; }
  fs.writeFileSync(path.join(OUT, n + ".jpg"),
    Buffer.from(img.data, "base64"));
  console.log("ok", n, ratio);
}
