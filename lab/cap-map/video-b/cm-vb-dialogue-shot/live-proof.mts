// Live proof (fal spend about USD 0.5): one 5 s line, one locked
// character, through our own planner. Step 1 the line as speech
// (fal, planFalSpeech/runFalSpeech); step 2 the one video call
// (runDialogueShot); step 3 the read-back (checkDialogue).
// Run: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
//   node --import tsx lab/cap-map/video-b/cm-vb-dialogue-shot/live-proof.mts
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { injectGate, openGate } from "../../../../tools/lib/pre-make.mjs";
import {
  addDraft, checkDialogue, lockAsset, planFalSpeech, runDialogueShot,
  runFalSpeech,
} from "../../../../packages/media-gen/src/index";
import { whisper } from "../../../../packages/audio-check/src/index";

const dir = "lab/cap-map/video-b/cm-vb-dialogue-shot";
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: "cap-map-cm-vb-dialogue-1", client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };
// the visual-making pause is lifted here by the lead's standing word for
// cap-map proofs; injected in code, as the tests do (4tr)
injectGate(openGate());
const LINE = "These dates have been in my family for generations.";
const log: any = { line: LINE, spend: [] };

// the character: the portrait made on 2026-12-20 for unit va-speech-shot
// (lab/cap-map/video-a/portrait.png). The registry record below is a
// stand-in of a finished stress test: the lock tries were NOT run in
// this proof; the gate is real, the tries are a recorded stand-in.
const portrait = new Uint8Array(fs.readFileSync(
  "lab/cap-map/video-a/portrait.png"));
const tries = (["angle", "shot-size", "scene-light", "two-shot"] as const)
  .flatMap((d, i) => [0, 1, 2].map((k) => ({ dimension: d,
    file: `stand-in-${i}${k}.png`, matches: true })));
const a: any = addDraft([], "noor", "character", "Noor");
const l: any = lockAsset(a.registry, "noor",
  { kind: "tries", tries, at: new Date().toISOString() });

// step 1: the line, spoken through fal
const sp: any = planFalSpeech({ text: LINE, voice: "Sarah",
  language: "en" });
if (sp.ok === false) throw new Error(sp.message);
const spoke: any = await runFalSpeech(ctx, sp);
if (!spoke.ok) throw new Error(spoke.message ?? spoke.code);
fs.writeFileSync(`${dir}/line.mp3`, spoke.bytes);
const secs = Number(execFileSync("ffprobe", ["-v", "error",
  "-show_entries", "format=duration", "-of", "csv=p=0",
  `${dir}/line.mp3`]).toString());
log.spend.push({ step: "speech", endpoint: sp.endpoint, voice: sp.voice,
  characters: LINE.length, usdMillionths: spoke.cost, id: spoke.id });
log.voiceSeconds = secs;

// step 2: the one video call
const ran: any = await runDialogueShot(ctx, { speaker: { id: "noor",
  pictures: [portrait], registry: l.registry }, voice: spoke.bytes,
voiceSeconds: secs, line: LINE, ratio: "16:9",
check: { notes: [], sections: ["look"] },
scene: "Noor, an Emirati woman in a black abaya and shayla, stands at "
  + "a date stall in a Dubai souq in soft morning light." });
if (!ran.ok) { log.refused = ran.message ?? ran.code;
  fs.writeFileSync(`${dir}/live-proof.log.json`,
    JSON.stringify(log, null, 1)); throw new Error(log.refused); }
fs.writeFileSync(`${dir}/dialogue.mp4`, ran.files[0]);
log.spend.push({ step: "video", fit: ran.fit, usdMillionths: ran.cost,
  id: ran.id, uploads: ran.uploads.map((u: any) => u.field) });

// step 3: read the clip back against the script
const t = whisper({ model: "Xenova/whisper-small",
  cache: "/tmp/whisper-cache", allowDownload: true });
const rep = await checkDialogue({ file: `${dir}/dialogue.mp4`,
  script: LINE, lang: "en", seconds: ran.fit.seconds }, t);
log.readBack = rep;
log.totalUsdMillionths = log.spend.reduce((n: number, s: any) =>
  n + s.usdMillionths, 0);
fs.writeFileSync(`${dir}/live-proof.log.json`,
  JSON.stringify(log, null, 1));
console.log(JSON.stringify(log, null, 1));
