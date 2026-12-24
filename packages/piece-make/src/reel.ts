// A reel from one spec: takes, the best of each, the sound, the text
// and captions, the finish, the cut, the export, then the beat gate.
import path from "node:path";
import type { LoudnessTarget } from "@payroll/marketing-audio-check";
import { beatSeconds, planShots }
  from "@payroll/marketing-spec-cost";
import { cuesOf, dressShot } from "./beats";
import { film } from "./reel-cut";
import { fixesOf, gateOf, measuresOf } from "./gating";
import { makeShot } from "./takes";
import { together } from "./par";
import { makeSound, type Sound } from "./sound";
import { marketingVisibleOf as seen } from
  "@payroll/marketing-social-templates";
import { readingDrawn } from "./arabic-stop";
import { readBack, readCaptions } from "./readback";
import { made, Stop, type Ctx } from "./run";
import type { PieceMade } from "./types";

const target = (c: Ctx): LoudnessTarget => {
  const l = c.profile.loudness;
  return { targetLufs: l?.targetLufs ?? -14,
    maxTruePeakDb: l?.maxTruePeakDb ?? -1,
    toleranceLu: l?.toleranceLu ?? 2 };
};

async function shotFiles(c: Ctx, secs: number[]): Promise<string[]> {
  const shots = planShots(c.spec, Math.min(c.canvas.width,
    c.canvas.height));
  const out = await together(shots.map((s) => () => makeShot({
    maker: c.seams.takes, ledger: c.ledger, log: c.log, dir: c.dir,
    width: c.canvas.width, height: c.canvas.height, fps: c.canvas.fps,
    rate: c.refs.rate, fixes: c.fixes, bought: c.bought, pool: c.pool }, s)));
  c.log.add("plan", `${shots.length} shots of ${secs.join(", ")} s`);
  return out;
}

async function dressAll(c: Ctx, files: string[], secs: number[],
  sound: Sound): Promise<string[]> {
  const out: string[] = [];
  for (const [i, f] of files.entries()) {
    const t = c.spec.beats[i]!.t;
    const words = (sound.words.find((w) => w.beat === i)?.words ?? [])
      .map((w) => ({ ...w, start: w.start - t, end: w.end - t }));
    out.push(await dressShot(c.spec, { shot: path.basename(f),
      seconds: secs[i]!, beat: i, words }, f, c.refs, c.canvas, c.dir,
    c.log));
  }
  return out;
}

/** Reads the drawn text and Arabic captions back from the film. */
async function readFilm(c: Ctx, secs: number[], sound: Sound,
  film: string): Promise<void> {
  const cued = c.spec.beats.flatMap((b, i) => {
    const words = sound.words.find((w) => w.beat === i)?.words ?? [];
    return cuesOf(c.spec, words.map((w) => ({ ...w, start: w.start - b.t,
      end: w.end - b.t })), c.refs.network)
      .map((q) => ({ beat: i, text: q.text,
        at: b.t + Math.min((q.start + q.end) / 2, secs[i]! - 0.1) }));
  });
  const drawn = [...c.spec.beats.map((b) => seen(b.text)),
    ...cued.map((q) => q.text)];
  await readingDrawn(c, drawn, film, async () => {
    const ocr = c.seams.ocr!;
    const got = [...await readBack(c.spec, secs, film, ocr, c.dir, c.log),
      ...await readCaptions(cued, film, ocr, c.dir, c.log)];
    const bad = got.filter((s) => !s.ok);
    if (bad.length) throw new Stop("text", "text did not read back",
      bad.map((b) => `beat ${b.beat + 1}: "${b.text}" read as `
        + `"${b.got.join(" ")}"`), null, film);
  });
}

export async function makeReel(c: Ctx): Promise<PieceMade> {
  const secs = beatSeconds(c.spec);
  const raw = await shotFiles(c, secs);
  const sound = await makeSound(c.spec, c.seams, c.ledger, c.dir,
    target(c), c.log);
  const dressed = await dressAll(c, raw, secs, sound);
  const cut = await film(c, dressed, secs, sound.file);
  await readFilm(c, secs, sound, cut.file);
  const m = await measuresOf(c.spec, [cut.file], c.seams);
  const g = await gateOf(m, [cut.file], c.refs, c.seams);
  if (!g.pass) throw new Stop("gate", "the beat gate refused delivery",
    fixesOf(g), g, cut.file);
  c.log.add("gate", "the beat gate passed on every dimension");
  return made(c, [cut.file], m, g, cut.route, cut.renderMs);
}
