// Live proof of cm-ss-picture-pipe: three people frames of one AI
// character through the typed fal path, then a look on the set.
// node --import tsx lab/cap-map/social-static/cm-ss-picture-pipe/run.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { characterOf, makePeopleSet, falDoor }
  from "../../../../tools/lib/social-people.mjs";
import { lookPort } from
  "../../../../packages/worker-service/src/social-look.ts";

const out = new URL("./", import.meta.url).pathname;
const jobs = process.env.MF_JOBS_ROOT
  ?? fs.mkdtempSync(path.join(os.tmpdir(), "pipe-"));
const job = process.env.MF_USAGE_JOB ?? "INT-cm-ss-picture-pipe";
const dir = path.join(jobs, "internal", job);
fs.mkdirSync(dir, { recursive: true });
const log = [];
const say = (s) => { log.push(s); console.log(s); };
const c = characterOf({ business: "Kestrel Bakery", order: "demo-o1" });
say(`character ${c.character.id}: ${c.character.sheet}`);
const door = falDoor({ job, dir, capUsd: 1,
  planId: process.env.MF_PLAN_ID });
const SCENES = [
  "Baker lifts a tray of golden loaves in a bright Dubai neighbourhood"
  + " bakery, waist-up, warm morning light.",
  "The same baker smiles at the shop counter beside a glass case of"
  + " pastries, waist-up.",
  "The same baker hands a paper bag of bread across the counter to an"
  + " unseen customer, waist-up."];
const set = await makePeopleSet({ character: c.character, scenes: SCENES,
  make: door.make, edit: door.edit });
if (!set.ok) { say(`REFUSED ${set.why}`); process.exit(1); }
let spend = 0;
for (const f of set.frames) {
  fs.writeFileSync(`${out}${f.id}.png`, f.bytes);
  spend += f.costUsd;
  say(`${f.id} standIn=${f.standIn} cost=${f.costUsd.toFixed(4)} bytes=${
    f.bytes.length}${f.why ? ` why=${f.why}` : ""}`);
}
say(`spend USD ${spend.toFixed(4)}`);
const files = new Map(set.frames.map((f) => [`${f.id}.png`, f.bytes]));
const piece = (f) => ({ id: f.id, kind: "post", platform: "instagram",
  day: "2026-12-23", caption: { en: "", ar: "" }, files: [`${f.id}.png`],
  standIn: f.standIn });
const t0 = performance.now();
await lookPort("halftone-generator", {
  read: async (n) => files.get(n),
  write: async (n, b) => { files.set(n, b); } }, 540)(set.frames.map(piece));
say(`look halftone-generator on ${set.frames.length} frames at 540 px: ${
  Math.round(performance.now() - t0)} ms`);
for (const [n, b] of files) {
  fs.writeFileSync(`${out}look-${n}`, b);
}
// the look on a rendered slide of the existing proof set
const slide = fs.readFileSync(new URL(
  "../out/1-post-en-poster/slide-1.png", import.meta.url));
for (const slug of ["halftone-generator", "riso-offset", "linocut"]) {
  const mem = new Map([["s.png", slide]]);
  const t1 = performance.now();
  await lookPort(slug, { read: async (n) => mem.get(n),
    write: async (n, b) => { mem.set(n, b); } }, 540)([{ id: "s",
    kind: "post", platform: "instagram", day: "2026-12-23",
    caption: { en: "", ar: "" }, files: ["s.png"], standIn: false }]);
  fs.writeFileSync(`${out}slide-${slug}.png`, mem.get("s.png"));
  say(`slide look ${slug} at 540 px: ${Math.round(performance.now() - t1)
  } ms, ${mem.get("s.png").length} bytes`);
}
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
