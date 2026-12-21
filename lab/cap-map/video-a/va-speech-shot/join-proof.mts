// Free part of the va-speech-shot proof: the stall script goes through
// the real storyboard and batch, the voice stage is planned, a stand-in
// measured length (the script's own speech time, NOT a made voice) is
// joined, and the speaking take is planned for Happy Wan
// reference-to-video with the voice as its audio reference. Nothing is
// sent, nothing is spent.
// Run: node --import tsx lab/cap-map/video-a/va-speech-shot/join-proof.mts
import {
  addDraft, batchPlan, joinVoices, lockAsset, planFalOp, planVoices,
  storyboard, type Registry, type Supply,
} from "../../../../packages/media-gen/src/index";
import { speechSeconds }
  from "../../../../packages/media-gen/src/speech-timing";
import type { FilmGuard }
  from "../../../../packages/media-gen/src/film-chain-guard";

const SCRIPT = `Title: The Dates Stall
Outline: A Dubai market seller shows a visitor her family dates.
Character: Mariam (34): an Emirati stall owner, warm and quick
Character: Omar (40): a visitor from Abu Dhabi
INT. SOUQ STALL - DAY
Cast: Mariam, Omar
> Mariam arranges a tray of Khalas dates on the counter.
Omar: (curious) Which are the sweetest?
Mariam: (smiling) These. My family has grown them for years.
EXT. MARINA PROMENADE - DUSK
\u25B3 Omar walks along the water holding a small box of dates.
`;
const AT = "2026-12-20T10:00:00Z";
const tries = (["angle", "shot-size", "scene-light", "two-shot"] as const)
  .flatMap((d, i) => [0, 1, 2].map((k) => ({ dimension: d,
    file: `t${i}${k}.png`, matches: true })));
function locked(ids: [string, "character" | "place"][]): Registry {
  let reg: Registry = [];
  for (const [id, kind] of ids) {
    const a = addDraft(reg, id, kind, id);
    if (!a.ok) throw new Error(a.message);
    const l = lockAsset(a.registry, id, kind === "character"
      ? { kind: "tries", tries, at: AT }
      : { kind: "reader", model: "blind-reader-1", passed: true,
        why: "same", pictures: 2, at: AT });
    if (!l.ok) throw new Error(l.message);
    reg = l.registry;
  }
  return reg;
}
const supply: Supply = {
  Mariam: { references: ["refs/mariam.png"] },
  Omar: { references: ["refs/omar.png"] },
  "Souq Stall": { references: ["refs/souq.png"] },
  "Marina Promenade": { references: ["refs/marina.png"] },
};
const guard: FilmGuard = {
  registry: locked([["mariam", "character"], ["omar", "character"],
    ["souq-stall", "place"], ["marina-promenade", "place"]]),
  request: (s) => ({ model: "happy_wan", mode: "t2v",
    fields: { duration: s.seconds, ratio: "16:9" } }),
  need: (s) => ({ shot: s.id, needs: ["text-to-video"],
    seconds: s.seconds, ratio: "16:9" }),
  estimate: () => 10,
};
const sb = storyboard(SCRIPT, { supply });
if (!sb.ok) throw new Error(sb.message);
const b = sb.board;
for (const c of b.sheet.characters) {
  c.voice = { id: `voice-${c.id}-01`, language: "en" };
}
const first = batchPlan(b, guard, { voice: true });
if (!first.ok) throw new Error(first.message);
console.log("BATCH before the voice is made");
for (const j of first.jobs) {
  console.log(` ${j.id} [${j.stage}] needs: ${j.needs.join(", ") || "-"}`);
}
console.log(" waves:", JSON.stringify(first.waves));
const v = planVoices(b.sheet, b.shots);
if (!v.ok) throw new Error(v.message);
const measured: Record<string, number> = {};
for (const j of v.jobs) {
  const t = b.shots.find((s) => s.id === j.shot)!.line!.text;
  measured[j.shot] = Math.round(speechSeconds(t, "standard") * 100) / 100;
}
console.log("STAND-IN measured voice (script speech time):",
  JSON.stringify(measured));
const joined = joinVoices(b, v.jobs, measured);
if (!joined.ok) throw new Error(joined.message);
console.log("FITS", JSON.stringify(joined.fits));
console.log("RECEIPT", JSON.stringify(joined.receipt));
const second = batchPlan(joined.board, guard, { voice: true });
if (!second.ok) throw new Error(second.message);
const talk = second.jobs.filter((j) => j.audio);
console.log("VIDEO JOBS WITH A VOICE", JSON.stringify(talk.map((j) => ({
  id: j.id, seconds: j.seconds, trim: j.trim, audio: j.audio,
  needs: j.needs }))));
const t = talk[0]!;
const plan = planFalOp("happy_wan", "reference-to-video", {
  prompt: "@Image1 speaks to camera at a souq stall, warm daylight.",
  duration: t.seconds!, resolution: "480p", audio: true,
  reference_image_urls: ["https://example.com/mariam.png"],
  reference_audio_urls: ["https://example.com/" + t.audio!.file] },
  { check: { notes: [], sections: ["look"] } });
console.log("HAPPY WAN PLAN", JSON.stringify("ok" in plan ? plan
  : { endpoint: plan.endpoint, fn: plan.fn,
    body: plan.body }));
