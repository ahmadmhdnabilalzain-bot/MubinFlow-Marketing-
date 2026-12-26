// Live proof of va-char-voice: both speakers of the stall script voiced
// through fal's speech route (no ElevenLabs key on this host), then
// each take measured with take-check, the words read back by Scribe on
// fal. Run through the sanctioned path (it names the plan call):
//   tools/fal-proof.mjs ... --run "node --import tsx <this file>"
// Wanted seconds is an estimate from the word count (2.5 words a
// second); the measures are reported, no take is judged by ear.
import fs from "node:fs";
import {
  checkTake, emptyContinuity, planFalSpeech, planVoices, runFalSpeech,
  storyboard,
} from "../../../../packages/media-gen/src/index";
import { scribeRun } from "../../../../tools/lib/fal-scribe.mjs";
import { readScribe } from "../../../../tools/lib/motion-voice.mjs";
import { jobDir, withUsage, writeCap }
  from "../../../../tools/lib/usage.mjs";

const out = "lab/cap-map/video-a/va-char-voice/live";
fs.mkdirSync(out, { recursive: true });
const job = process.env.MF_USAGE_JOB!;
const planId = process.env.MF_PLAN_ID!;
writeCap(jobDir(process.env.MF_JOBS_ROOT!, job)!, 6);
const SCRIPT = fs.readFileSync(
  "lab/cap-map/video-a/va-char-voice/stall-script.txt", "utf8");
const sb: any = storyboard(SCRIPT, { supply: {
  Mariam: { references: ["refs/mariam.png"] },
  Omar: { references: ["refs/omar.png"] } } });
if (!sb.ok) throw new Error(sb.message);
const c = emptyContinuity();
c.characters.push({ id: "mariam", name: "Mariam (AI character)",
  references: [], voice: { id: "EXAVITQu4vr4xnSDxMaL", language: "ar" } });
c.characters.push({ id: "omar", name: "Omar (AI character)",
  references: [], voice: { id: "JBFqnCBsd6RMkjVDRZzb", language: "en" } });
const plan: any = planVoices(c, sb.board.shots);
if (!plan.ok) throw new Error(plan.message);
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId, client: "cap-map", key: "proxy-injected", http,
  timeoutMs: 600000, filmDelivery: "inline", ceilings: {}, references: [],
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)) };
const transcribe = async (a: any) => {
  const j = readScribe(await withUsage({ job, step: "voice-takecheck",
    role: "generation-specialist", planId }, () => scribeRun(a.bytes)));
  return { ok: true, cost: 0, costBasis: "usage", transcript: {
    service: "scribe", model: "scribe-v2", language: j.language,
    words: j.words, durationSeconds: j.seconds ?? 0 } };
};
const log: any[] = []; let table = 0;
for (const j of plan.jobs) {
  const op: any = planFalSpeech({ text: j.sheet.prompt, voice: j.voiceId,
    language: j.language });
  if (op.ok === false) { log.push({ shot: j.shot, refused: op.message });
    continue; }
  const got: any = await runFalSpeech(ctx, op);
  if (!got.ok) { log.push({ shot: j.shot, failed: got.message }); continue; }
  const f = `${out}/${j.shot}-${j.who.toLowerCase()}.mp3`;
  fs.writeFileSync(f, got.bytes); table += got.cost;
  const words = j.sheet.prompt.split(/\s+/).length;
  const rep = await checkTake(got.bytes, { kind: "voice",
    wantedSeconds: Math.max(1, words / 2.5), script: j.sheet.prompt,
    transcribe, language: j.language });
  log.push({ shot: j.shot, who: j.who, language: j.language, file: f,
    bytes: got.bytes.length, chars: j.sheet.prompt.length,
    costMicros: got.cost, pass: rep.pass, heard: rep.heard,
    measures: rep.measures.map((m) => `${m.name}=${m.value} `
      + `(${m.limit}) ${m.pass ? "ok" : "OUT"}`) });
}
fs.writeFileSync(`${out}/live-voice.json`, JSON.stringify(
  { speechByTableMicros: table, takes: log }, null, 1));
console.log(JSON.stringify({ speechByTableMicros: table, takes: log },
  null, 1));
