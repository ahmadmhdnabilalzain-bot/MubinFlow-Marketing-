// Free proof for the video-a cap map: nothing is sent, nothing spent.
// Run: node --import tsx lab/cap-map/video-a/plan-proof.mts
import {
  addDraft, batchPlan, lockAsset, planFalOp, planStoryboard, runTime,
  shotTable, storyboard, type Registry, type Supply,
} from "../../../packages/media-gen/src/index";
import type { FilmGuard }
  from "../../../packages/media-gen/src/film-chain-guard";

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
△ Omar walks along the water holding a small box of dates.
`;
const AT = "2026-12-20T10:00:00Z";
const tries = Array.from({ length: 10 }, (_, i) => ({
  dimension: (["angle", "shot-size", "scene-light", "two-shot"] as const)[
    i % 4]!, file: `t${i}.png`, matches: true }));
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
const bible = { face: "oval face", hair: "black hair under a shayla",
  build: "slim", skin: "olive", wardrobe: "cream abaya",
  signature: "gold ring" };
const supply: Supply = {
  Mariam: { references: ["refs/mariam.png"], bible },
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
const out: Record<string, unknown> = {};
const sb = storyboard(SCRIPT, { supply });
if (!sb.ok) throw new Error(sb.message);
out.shotTable = shotTable(sb.board.shots);
out.runSeconds = runTime(sb.board.shots);
const pl = planStoryboard(sb.board, guard);
out.film = pl.ok ? { ok: true, shots: pl.shots.length } : pl;
const bp = batchPlan(sb.board, guard);
out.batch = bp.ok ? { jobs: bp.jobs.length, waves: bp.waves.length,
  stages: [...new Set(bp.jobs.map((j) => j.stage))] } : bp;

const CHECK = { notes: [], sections: ["look"] };
const U = "https://example.com/";
const P = "A Dubai marina promenade at dusk, a man walks and smiles.";
const ops: [string, string, Record<string, unknown>][] = [
  ["muse_video_2_0", "text-to-video", { prompt: P, duration: 5 }],
  ["muse_video_2_0", "image-to-video", { prompt: P, duration: 5,
    image_url: U + "a.png" }],
  ["muse_video_2_0", "reference-to-video", { prompt: "@Image1 speaks",
    duration: 5, reference_image_urls: [U + "a.png"],
    reference_audio_urls: [U + "v.mp3"] }],
  ["muse_video_2_0", "continue-video", { prompt: P, duration: 5,
    video_url: U + "a.mp4" }],
  ["muse_video_2_0", "video-to-video", { prompt: P, duration: 5,
    video_urls: [U + "a.mp4"] }],
  ["happy_wan", "image-to-video", { prompt: P, duration: 5,
    start_image_url: U + "a.png", end_image_url: U + "b.png" }],
  ["happy_wan", "reference-to-video", { prompt: "Image 1 speaks",
    duration: 5, reference_image_urls: [U + "a.png"],
    reference_audio_urls: [U + "v.mp3"], audio: true }],
  ["happy_wan", "extend-video", { prompt: P, duration: 5,
    video_url: U + "a.mp4" }],
  ["happy_wan", "edit-video", { prompt: P, video_url: U + "a.mp4" }],
  ["happy_wan", "reference-to-video", { prompt: "Image 1 moves as in "
    + "the film", duration: 5, reference_image_urls: [U + "a.png"],
    reference_video_urls: [U + "m.mp4"] }],
];
out.ops = ops.map(([m, f, i]) => {
  const r: any = planFalOp(m, f, i, { check: CHECK,
    facts: { inputSeconds: 5 } as never });
  return { model: m, fn: f, ok: r.ok !== false, cost: r.cost,
    why: r.ok === false ? r.message : undefined };
});
console.log(JSON.stringify(out, null, 1));
