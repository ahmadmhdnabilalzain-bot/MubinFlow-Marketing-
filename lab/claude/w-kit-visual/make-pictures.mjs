// Pictures for the kit samples (LEDGER 4nv): Nano Banana through the
// metered gateway, job INT-kit-visual, guard cap USD 100. Made-up
// places and things only; no people, no lettering in the picture.
//   NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=<root> node make-pictures.mjs
import fs from "node:fs";
import path from "node:path";
import { gatedFetch, jobDir, withUsage, writeCap, readUsage, spentUsd }
  from "../../../tools/lib/usage.mjs";

const ROOT = process.env.MF_JOBS_ROOT ?? "/tmp/mf-jobs";
const JOB = "INT-kit-visual";
const OUT = process.argv[2] ?? "lab/claude/w-kit-visual/pictures";
const URL = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/interactions";
const SHOTS = {
  "tea-wide": ["16:9", "A calm tea house table seen from above-left in warm "
    + "natural window light: a clay teapot, two small glass cups with green "
    + "tea, dried dates on a linen cloth, a sprig of leaves. Soft cream, "
    + "deep green and honey-gold tones. Empty space on the left third. No "
    + "text, no people, no logos."],
  "tea-square": ["1:1", "Close crop of green tea leaves unfurling in a "
    + "glass cup, steam, soft side light, cream and deep green, honey-gold "
    + "highlight. No text, no people."],
  "tea-detail": ["4:3", "A hand-thrown ceramic cup and a brass spoon on "
    + "pale stone, morning light, long soft shadow, muted cream and green. "
    + "No text, no people."],
  "build-wide": ["16:9", "A modern fit-out interior in Dubai, unfinished "
    + "partition walls, warm site light, steel blue and sand tones, "
    + "architect's scale rule and rolled drawings on a clean table. Empty "
    + "space on the left. No text, no people."],
};
const only = process.argv.slice(3);
writeCap(jobDir(ROOT, JOB), 100);
fs.mkdirSync(OUT, { recursive: true });
for (const [name, [ratio, prompt]] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const body = { model: "gemini-nano-banana-3",
    input: [{ type: "text", text: prompt }],
    response_format: { type: "image", aspect_ratio: ratio,
      image_size: "1K", mime_type: "image/jpeg" },
    generation_config: { thinking_level: "minimal" },
    store: false, stream: false, background: false };
  const res = await withUsage({ job: JOB, step: "samples",
    role: "image-maker", root: ROOT }, () => gatedFetch(URL, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(body) }));
  const text = await res.text();
  if (res.status !== 200) { console.log(name, res.status, text.slice(0, 300)); continue; }
  const j = JSON.parse(text);
  const find = (o) => !o || typeof o !== "object" ? null
    : o.type === "image" && o.data ? o
    : Object.values(o).map(find).find(Boolean) ?? null;
  const img = find(j);
  if (!img) { console.log(name, "no image in answer", text.slice(0, 300)); continue; }
  fs.writeFileSync(path.join(OUT, name + ".jpg"), Buffer.from(img.data, "base64"));
  console.log(name, "saved", img.data.length);
}
console.log("spent USD", spentUsd(readUsage(jobDir(ROOT, JOB))));
