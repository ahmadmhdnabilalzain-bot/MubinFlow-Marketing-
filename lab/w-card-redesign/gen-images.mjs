// Makes the sample pictures for the card page through the metered
// gateway (Nano Banana 3, Interactions API, no Arabic script, made-up
// people only): MF_JOBS_ROOT=lab/w-card-redesign/jobs
//   NODE_USE_ENV_PROXY=1 node lab/w-card-redesign/gen-images.mjs
//   <name> "<prompt>" [ratio] [tier]
import fs from "node:fs";
import { gatedFetch, jobDir, withUsage, writeCap, readCap }
  from "../../tools/lib/usage.mjs";

const ROOT = process.env.MF_JOBS_ROOT ?? "lab/w-card-redesign/jobs";
const JOB = "INT-card-samples";
const URL_ = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-nano-banana-3:generateContent";   // metered; /interactions is not
const [name, prompt, ratio = "1:1", tier = "1K", ref] =
  process.argv.slice(2);
const refPart = ref ? [{ inlineData: { mimeType: "image/jpeg",
  data: fs.readFileSync(ref).toString("base64") } }] : [];
const dir = jobDir(ROOT, JOB);
if (readCap(dir) === null) writeCap(dir, 100);   // runaway guard (4nv)
const res = await withUsage({ job: JOB, step: `picture-${name}`,
  role: "graphic-designer", root: ROOT }, () => gatedFetch(URL_, {
  method: "POST", headers: { "content-type": "application/json",
    "user-agent": "mubinflow-marketing-review/1" },
  body: JSON.stringify({ contents: [{ role: "user",
    parts: [...refPart, { text: prompt }] }],
  generationConfig: { responseModalities: ["IMAGE"],
    imageConfig: { aspectRatio: ratio, imageSize: tier } } }) }));
const raw = await res.text();
let j = {}; try { j = JSON.parse(raw); } catch { console.log(raw.slice(0, 300)); }
const p = (j.candidates?.[0]?.content?.parts ?? []).find((x) => x.inlineData);
const img = p ? { data: p.inlineData.data } : null;
console.log(name, "HTTP", res.status, img ? "image" : raw.slice(0, 400));
if (img) fs.writeFileSync(`lab/w-card-redesign/images/${name}.jpg`,
  Buffer.from(img.data, "base64"));
