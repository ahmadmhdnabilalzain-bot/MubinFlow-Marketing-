// A small live check that gemini-4-carbon really sees a picture the
// session sends back in a tool reply (the full creative-director run
// is in run.mts; this one is cheap). Job INT-cd-gemini, same cap.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { marketingGeminiSession } from "../../packages/runner/src";
import { withUsage } from "../../tools/lib/usage.mjs";

const PICTURE = path.resolve("lab/landing-concepts/c1.jpg");
const out = path.resolve("lab/w-cd-gemini/vision");
mkdirSync(out, { recursive: true });
const events: unknown[] = [];
const end = await withUsage({ job: "INT-cd-gemini", step: "vision-check",
  role: "creative-director", root: path.resolve(process.env["MF_JOBS_ROOT"]
    ?? "lab/w-cd-gemini/jobs") }, () => marketingGeminiSession().run({
  system: "You are a creative director. Call `get_picture` first, then "
    + "describe in three short lines what is really in the picture: its "
    + "main parts, colours and any text you can read.",
  first: "Look at the picture the host holds.",
  model: "gemini-4-carbon", native: [],
  tools: [{ name: "get_picture", description: "The picture to judge.",
    inputSchema: { type: "object", properties: {} } }],
  limits: { maxTurns: 4, maxSeconds: 120, maxCostMicros: 60_000 },
  signal: new AbortController().signal,
  dispatch: async (name) => ({ text: `${name}: the picture is attached`,
    images: [{ path: PICTURE, mediaType: "image/jpeg" }] }),
  emit: (e) => events.push(e) }));
writeFileSync(path.join(out, "vision.json"),
  JSON.stringify({ end, events }, null, 1));
console.log(JSON.stringify({ end, events }, null, 1));
