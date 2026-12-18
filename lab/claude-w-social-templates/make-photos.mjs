// Sample pictures for the social templates (LEDGER 4nv): made-up
// places, objects and (professional) made-up people, no lettering, through the metered
// gateway in an INT job folder (cap {"capUsd": 100} as a runaway guard).
// Usage: node --import tsx make-photos.mjs <photos-dir> <jobs-root>
import fs from "node:fs";
import { CLIENTS } from "./clients.mjs";
import path from "node:path";
import { withUsage, gatedFetch, writeCap, jobDir }
  from "../../tools/lib/usage.mjs";

const [out, root] = process.argv.slice(2);
const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";
// generateContent, not Interactions: the gateway meters only the
// ":generateContent" routes, so this is the metered picture route.
const URL_ = `${RELAY}/generativelanguage.googleapis.com/v1beta/models/`
  + "gemini-nano-banana-3:generateContent";
const JOB = "INT-social-templates";
const STYLE = "editorial photograph, natural light, rich colour, shallow "
  + "depth of field, no lettering, no logos";
const SCENES = {
  hosp: ["a brass teapot pouring a long stream of amber tea into a small "
    + "glass, steam rising, warm dark moody backdrop, backlit, magazine "
    + "campaign photograph, 85mm",
  "a tea house table: a tall glass of hot mint tea with fresh mint "
    + "leaves on a brass tray beside a small brass teapot, a hand "
    + "reaching for the glass, soft natural light, magazine campaign "
    + "photograph",
  "macro close-up of steam rising from a glass of amber tea beside "
    + "cardamom pods and a cinnamon stick, shallow depth of field, "
    + "magazine campaign photograph"],
  ret: ["a glass perfume bottle with a gold cap on pale stone, soft long "
    + "shadow, studio light",
  "an amber perfume bottle among dried rose petals and oud chips, "
    + "dramatic side light",
  "two minimal perfume bottles on a marble plinth with a curved shadow"],
  pro: ["a hand holding a small round hand mirror that reflects a bright "
    + "natural smile, soft window light, pale teal background, magazine "
    + "campaign photograph, 85mm, Kodak Portra",
  "an editorial still life of a white ceramic cup, a bamboo toothbrush and "
    + "a sprig of eucalyptus on pale marble, soft side light, magazine "
    + "campaign photograph",
  "close detail of a dentist's gloved hands holding a tablet that shows a "
    + "smile design, shallow depth of field, clean teal and white clinic, "
    + "magazine campaign photograph"],
  prop: ["a contemporary four-bedroom sandstone villa in the Dubai "
    + "desert at golden hour, a turquoise pool in front, palm trees, warm "
    + "lit windows, wide architectural magazine photograph, 24mm",
  "an open-plan villa living room with floor-to-ceiling glass doors "
    + "opening onto a pool terrace and the desert dunes beyond, warm "
    + "evening light, architectural magazine photograph",
  "a hand holding a brass house key in the foreground, a new villa with "
    + "a pool softly blurred behind, golden hour, shallow depth of field, "
    + "magazine campaign photograph"],
};
const dir = jobDir(root, JOB);
fs.mkdirSync(path.join(dir, "order-file"), { recursive: true });
writeCap(dir, 100);

async function make(file, prompt, ratio, business) {
  for (let t = 1; ; t++) {
    try { return await once(file, prompt, ratio, business); } catch (e) {
      if (t >= 4) throw e;
      console.log("retry", file, String(e).slice(0, 80));
    }
  }
}

async function once(file, prompt, ratio, business) {
  if (fs.existsSync(file)) return;
  const body = { contents: [{ parts: [{ text: `${prompt}, ${STYLE}` }] }],
    generationConfig: { responseModalities: ["IMAGE"],
      imageConfig: { aspectRatio: ratio, imageSize: process.env.SIZE ?? "1K" } } };
  const res = await withUsage({ job: JOB, step: "photos", role: "worker",
    root }, () => gatedFetch(URL_, { method: "POST", headers: {
      "content-type": "application/json" },
    body: JSON.stringify(body) }));
  const j = await res.json();
  const img = (j.candidates?.[0]?.content?.parts ?? []).find((x) =>
    x.inlineData)?.inlineData;
  if (!img?.data) throw new Error(`${file}: ${JSON.stringify(j).slice(0, 300)}`);
  fs.writeFileSync(file, Buffer.from(img.data, "base64"));
  fs.writeFileSync(`${file}.business`, `${business}\n`);
  console.log("made", file);
}
fs.mkdirSync(out, { recursive: true });
const jobs = [];
for (const [k, list] of Object.entries(SCENES)) {
  if (process.env.ONLY && process.env.ONLY !== k) continue;
  list.forEach((p, i) => {
    jobs.push(() => make(path.join(out, `${k}-${i + 1}-45.jpg`), p, "4:5",
      CLIENTS[k].brand.name));
    jobs.push(() => make(path.join(out, `${k}-${i + 1}-916.jpg`), p,
      "9:16", CLIENTS[k].brand.name));
  });
}
if (process.env.ONE) jobs.length = 1;
let n = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (n < jobs.length) await jobs[n++]();
}));
