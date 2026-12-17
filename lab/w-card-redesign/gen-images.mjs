// Makes the sample pictures for the card page through the metered
// gateway (Nano Banana, picture role, no Arabic script, made-up people
// only): MF_JOBS_ROOT=lab/w-card-redesign/jobs NODE_USE_ENV_PROXY=1
//   node lab/w-card-redesign/gen-images.mjs <name> <model> "<prompt>" [ratio]
import fs from "node:fs";
import { gatedFetch, jobDir, withUsage, writeCap, readCap }
  from "../../tools/lib/usage.mjs";

const ROOT = process.env.MF_JOBS_ROOT ?? "lab/w-card-redesign/jobs";
const JOB = "INT-card-samples";
const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models";
const [name, model, prompt, ratio = "1:1"] = process.argv.slice(2);
const dir = jobDir(ROOT, JOB);
if (readCap(dir) === null) writeCap(dir, 100);   // runaway guard (4nv)
const res = await withUsage({ job: JOB, step: `picture-${name}`,
  role: "graphic-designer", root: ROOT }, () => gatedFetch(
  `${RELAY}/${model}:generateContent`, { method: "POST",
    headers: { "content-type": "application/json",
      "user-agent": "mubinflow-marketing-review/1" },
    body: JSON.stringify({ contents: [{ role: "user",
      parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ["IMAGE"],
      imageConfig: { aspectRatio: ratio } } }) }));
const raw = await res.text();
let j = {}; try { j = JSON.parse(raw); } catch { console.log("raw:", raw.slice(0, 300)); }
const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
console.log(name, "HTTP", res.status, part ? "image" : JSON.stringify(j)
  .slice(0, 400));
if (part) {
  const ext = part.inlineData.mimeType.includes("jpeg") ? "jpg" : "png";
  fs.writeFileSync(`lab/w-card-redesign/images/${name}.${ext}`,
    Buffer.from(part.inlineData.data, "base64"));
}
