// The batch generation plan: every picture and film the storyboard
// needs as a job with what it waits on, grouped into waves that can
// run together (a queue runs a wave at a time, up to `parallel`
// jobs at once). Chained shots wait for the shot before.
import { filmChecks, type FilmChecks, type FilmGuard }
  from "./film-chain-guard";
import { STYLES } from "./storyboard-camera";
import { anchorText, supplied, type Supply } from "./storyboard-bible";
import type { Storyboard } from "./storyboard-plan";
import { idOf } from "./storyboard-script";
import { planVoices } from "./storyboard-voice";
import type { VoiceSlice } from "./film-voice-join";

export type Job = {
  id: string; stage: "reference" | "frame" | "voice" | "video"; target: string;
  prompt: string; needs: string[]; tries: number;
  /** The file a reference or frame job writes. */
  file?: string;
  /** A video job: seconds asked of the model, and the length the
   * edit trims it to when it was lengthened to the model's minimum. */
  seconds?: number; trim?: number;
  /** A voice job: the voice and language its line is made in. */
  voiceId?: string; language?: "en" | "ar";
  /** A video job: the part of the made voice it takes as its audio
   * reference, set once the voice is measured and joined. */
  audio?: VoiceSlice;
};

export type Batch = { jobs: Job[]; waves: string[][];
  /** The free checks the film passed; absent while pictures are due. */
  checks?: FilmChecks;
  /** Shots held back until the pictures they need are locked. */
  held?: string[] };

export type BatchOut = ({ ok: true } & Batch)
  | { ok: false; message: string };

type BatchOptions = { style?: string; supply?: Supply; tries?: number;
  parallel?: number;
  /** Plan a voice job for every speaking shot: the shot's video
   * waits for it, and a speaker with no voice refuses the plan. */
  voice?: boolean };

function refJobs(b: Storyboard, o: BatchOptions): Job[] {
  const style = STYLES[o.style ?? "realistic"]!.note;
  const supply = o.supply ?? {};
  return b.needs.map((need) => {
    const [kind, id] = need.split(":") as [string, string];
    const p = b.doc.people.find((x) => idOf(x.name) === id);
    const place = b.doc.scenes.find((s) => idOf(s.place) === id);
    const text = kind === "character" && p
      ? `Character sheet, front, side and three-quarter views, plain `
        + `background: ${anchorText(p.name,
          supplied(supply, p.name)?.bible)}`
        + (p.bio ? `, ${p.bio}` : "")
      : `Empty location, no people: ${place?.place ?? id}`;
    return { id: `ref-${id}`, stage: "reference" as const, target: need,
      prompt: `${text}. ${style}.`, needs: [], tries: o.tries ?? 2,
      file: `refs/${id}.png` };
  });
}

function levels(jobs: Job[], parallel: number): string[][] {
  const level = new Map<string, number>();
  for (const j of jobs) {
    level.set(j.id, Math.max(-1, ...j.needs.map((n) => level.get(n) ?? -1))
      + 1);
  }
  const waves: string[][] = [];
  for (const j of jobs) (waves[level.get(j.id)!] ??= []).push(j.id);
  return waves.flatMap((w) => {
    const out: string[][] = [];
    for (let i = 0; i < w.length; i += parallel) {
      out.push(w.slice(i, i + parallel));
    }
    return out;
  });
}

function voiceJobs(b: Storyboard, tries: number): Job[] | string {
  const p = planVoices(b.sheet, b.shots);
  if (!p.ok) return p.message;
  return p.jobs.map((v) => ({ id: `voice-${v.shot}`, stage: "voice" as const,
    target: v.shot, prompt: v.sheet.prompt, needs: [], tries,
    file: `voice/${v.shot}.mp3`, voiceId: v.voiceId,
    language: v.language }));
}

const shotOf = (b: Storyboard, take: string) => b.shots.find((s) =>
  take === s.id || /-t\d+$/.test(take) && take.startsWith(s.id + "-t"));

function allJobs(b: Storyboard, o: BatchOptions, refs: Job[],
  voices: Job[]): Job[] {
  const needOf = (shot: Storyboard["film"][number]) => [
    ...(shot.characters ?? []).map((c) => `ref-${c}`),
    ...(shot.place ? [`ref-${shot.place}`] : [])]
    .filter((id) => refs.some((r) => r.id === id));
  const jobs: Job[] = [...refs, ...voices]; const tries = o.tries ?? 2;
  const said = new Set(voices.map((v) => v.target));
  for (const [i, s] of b.film.entries()) {
    const chained = s.chain === true;
    const prev = b.film[i - 1];
    if (!chained) jobs.push({ id: `frame-${s.id}`, stage: "frame",
      target: s.id, prompt: s.prompt, needs: needOf(s), tries,
      file: `frames/${s.id}.png` });
    const talk = said.has(shotOf(b, s.id)?.id ?? "")
      ? [`voice-${shotOf(b, s.id)!.id}`] : [];
    const voiced = (s as { voice?: VoiceSlice }).voice;
    jobs.push({ id: `video-${s.id}`, stage: "video", target: s.id,
      prompt: s.prompt, tries, seconds: s.seconds,
      ...(s.trim !== undefined ? { trim: s.trim } : {}),
      ...(voiced ? { audio: voiced } : {}),
      needs: [...(chained && prev
        ? [`video-${prev.id}`, ...needOf(s)]
        : [`frame-${s.id}`]), ...talk] });
  }
  return jobs;
}

/** Turns a storyboard into jobs and waves. While pictures are still
 * due only the reference jobs go out and the film is held; once none
 * are due the film passes the free checks (`filmChecks`) first, and
 * any refusal returns no jobs at all. */
export function batchPlan(b: Storyboard, guard: FilmGuard,
  o: BatchOptions = {}): BatchOut {
  const refs = refJobs(b, o); const par = o.parallel ?? 4;
  if (b.needs.length) return { ok: true, jobs: refs,
    waves: levels(refs, par), held: b.film.map((s) => s.id) };
  const c = filmChecks(guard, b.film);
  if (!c.ok) return { ok: false, message: c.message };
  const voices = o.voice ? voiceJobs(b, o.tries ?? 2) : [];
  if (typeof voices === "string") return { ok: false, message: voices };
  const jobs = allJobs(b, o, refs, voices);
  const { ok: _ok, ...checks } = c;
  return { ok: true, jobs, waves: levels(jobs, par), checks };
}
