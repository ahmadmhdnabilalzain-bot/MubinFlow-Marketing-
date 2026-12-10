// The batch generation plan: every picture and film the storyboard
// needs as a job with what it waits on, grouped into waves that can
// run together (a queue runs a wave at a time, up to `parallel`
// jobs at once). Chained shots wait for the shot before.
import { STYLES } from "./storyboard-camera";
import { anchorText, supplied, type Supply } from "./storyboard-bible";
import type { Storyboard } from "./storyboard-plan";
import { idOf } from "./storyboard-script";

export type Job = {
  id: string; stage: "reference" | "frame" | "video"; target: string;
  prompt: string; needs: string[]; tries: number;
  /** The file a reference or frame job writes. */
  file?: string;
};

export type Batch = { jobs: Job[]; waves: string[][] };

type BatchOptions = { style?: string; supply?: Supply; tries?: number;
  parallel?: number };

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

/** Turns a storyboard into jobs and waves. */
export function batchPlan(b: Storyboard, o: BatchOptions = {}): Batch {
  const refs = refJobs(b, o);
  const needOf = (shot: Storyboard["film"][number]) => [
    ...(shot.characters ?? []).map((c) => `ref-${c}`),
    ...(shot.place ? [`ref-${shot.place}`] : [])]
    .filter((id) => refs.some((r) => r.id === id));
  const jobs: Job[] = [...refs]; const tries = o.tries ?? 2;
  for (const [i, s] of b.film.entries()) {
    const chained = s.chain === true;
    const prev = b.film[i - 1];
    if (!chained) jobs.push({ id: `frame-${s.id}`, stage: "frame",
      target: s.id, prompt: s.prompt, needs: needOf(s), tries,
      file: `frames/${s.id}.png` });
    jobs.push({ id: `video-${s.id}`, stage: "video", target: s.id,
      prompt: s.prompt, tries, needs: chained && prev
        ? [`video-${prev.id}`, ...needOf(s)]
        : [`frame-${s.id}`] });
  }
  return { jobs, waves: levels(jobs, o.parallel ?? 4) };
}
