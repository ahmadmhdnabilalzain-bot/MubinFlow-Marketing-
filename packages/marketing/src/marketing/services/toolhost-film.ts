// The film stage of `site_check`: after the checks, the host films the
// page at the sizes of the contract and each reference at the desktop
// size, through the film port, stores each webm and each still as the
// client's files and says whether the GPU drew them. Nothing here
// throws: every failure becomes a note and a FAIL `film-gpu`, so the
// checks already made are never lost. What the port answers is data.
import { MARKETING_LOOP_GUARD } from "./loop-guards";
import {
  MARKETING_FILM_CHECK_ID, MARKETING_FILM_LIMITS, marketingSiteAddressCheck,
  type MarketingSiteCheck, type MarketingSiteCheckFilm,
} from "@payroll/contract";
import type { MarketingFilmPort } from "../ports";
import type { MarketingToolEnv } from "./toolhost-types";
import { marketingToldCut } from "./told-cut";

const PURPOSE = "evidence";
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/g;
const say = (s: string, n = 200) => s.replace(CONTROL, " ").trim()
  .slice(0, n);

/** The page that was checked: what to film and how to name it. */
export type FilmPage = { kind: "preview" | "own-site"; url: string;
  shown: string; preview?: string };

/** What the stage hands back to the answer. */
export type FilmStage = { films: MarketingSiteCheckFilm[];
  check: MarketingSiteCheck; notes: string[] };

type Job = { target: "page" | "reference"; address: string;
  site?: Uint8Array; url?: string; width: number; height: number };

/** A reference must be a public https page: no login, no private,
 * local or IP-literal-to-private host (the contract's address rule).
 * The studio must still enforce the same on every redirect. */
export function marketingFilmReference(r: string): string | null {
  const a = marketingSiteAddressCheck(r);
  if (!a.ok || !a.url.startsWith("https:")) return null;
  return a.url.slice(0, 2000);
}

const noFilm = (note: string): FilmStage => ({ films: [], notes: [note],
  check: { id: MARKETING_FILM_CHECK_ID, status: "FAIL", evidence: note,
    never: [] } });

async function pageJobs(port: MarketingFilmPort, env: MarketingToolEnv,
  p: FilmPage, notes: string[]): Promise<Job[]> {
  let src: { site?: Uint8Array; url?: string };
  if (p.kind === "preview") {
    const { client } = env.run;
    const k = await port.pack(client, env.run.task.id, p.preview ?? "");
    if (!k.ok) {
      notes.push(`page not filmed: ${k.code}, ${say(k.message, 150)}`);
      return [];
    }
    src = { site: k.tgz };
  } else src = { url: p.url };
  return MARKETING_FILM_LIMITS.page.map((s) => ({ target: "page" as const,
    address: p.shown, width: s.width, height: s.height, ...src }));
}

function referenceJobs(refs: string[], notes: string[]): Job[] {
  const { width, height } = MARKETING_FILM_LIMITS.reference;
  const jobs: Job[] = [];
  for (const r of refs) {
    const url = marketingFilmReference(r);
    if (url === null) {
      notes.push(`reference refused: ${say(r, 80)} is not a public https `
        + "address");
    } else jobs.push({ target: "reference", address: url, url, width,
      height });
  }
  return jobs;
}

async function keepFilm(env: MarketingToolEnv, j: Job,
  m: { video: Uint8Array; frames: Uint8Array[]; renderer: string;
    gpu: boolean; stored?: () => void }, notes: string[]):
  Promise<MarketingSiteCheckFilm | null> {
  const { client } = env.run;
  const put = (bytes: Uint8Array, extension: string) =>
    env.ports.files.put(client, { purpose: PURPOSE, bytes, extension });
  const v = await put(m.video, "webm");
  if (!v.ok) {
    notes.push(`film of ${say(j.address, 80)} at ${j.width}px not kept: `
      + say(v.message, 120));
    return null;
  }
  m.stored?.();
  const stills = await Promise.all(m.frames.map((f) => put(f, "jpeg")));
  const frames = stills.flatMap((s) => s.ok ? [s.ref] : []);
  if (frames.length < stills.length) notes.push(`${stills.length
    - frames.length} stills of ${say(j.address, 80)} not kept`);
  return { target: j.target, address: j.address.slice(0, 2000),
    width: j.width, gpu: m.gpu, renderer: say(m.renderer), ref: v.ref,
    frames: frames.slice(0, MARKETING_FILM_LIMITS.frames) };
}

async function one(env: MarketingToolEnv, port: MarketingFilmPort, j: Job,
  notes: string[]): Promise<MarketingSiteCheckFilm | null> {
  try {
    const a = await port.film({ width: j.width, height: j.height,
      seconds: MARKETING_FILM_LIMITS.seconds,
      frames: MARKETING_FILM_LIMITS.frames,
      ...(j.site ? { site: j.site } : {}),
      ...(j.url ? { url: j.url } : {}) });
    if (!a.ok) {
      notes.push(`film of ${say(j.address, 80)} at ${j.width}px: `
        + `${a.code}, ${say(a.message, 150)}`);
      return null;
    }
    return await keepFilm(env, j, a, notes);
  } catch (e) {
    notes.push(`film of ${say(j.address, 80)} did not finish: `
      + say(String((e as Error)?.message ?? "").split("\n")[0]!, 120));
    return null;
  }
}

function verdict(films: MarketingSiteCheckFilm[],
  asked: number): MarketingSiteCheck {
  const soft = films.filter((f) => !f.gpu);
  const ok = films.length > 0 && films.length === asked && !soft.length;
  const evidence = ok ? `${films.length} films, all drawn by the GPU`
    : films.length === 0 ? "no film was made; see the notes"
      : [soft.length ? `not drawn by the GPU: ${soft.map((f) => `${f
        .width}px ${f.renderer || "none"}`).join("; ")}` : "",
      films.length < asked ? `${films.length} of ${asked} films made`
        : ""].filter(Boolean).join("; ");
  return { id: MARKETING_FILM_CHECK_ID, status: ok ? "PASS" : "FAIL",
    evidence: marketingToldCut(evidence, 600), never: [] };
}

/** Films the page and the references. `allowed` is false when the task
 * has used its films; `port` is absent when no studio is configured. */
export async function marketingFilmStage(env: MarketingToolEnv,
  port: MarketingFilmPort | undefined, p: FilmPage, refs: string[],
  allowed: boolean): Promise<FilmStage> {
  if (!port) return noFilm("films not made: no film studio is configured");
  if (!allowed) return noFilm("films not made: this task has used its "
    + `${env.opts.films ?? MARKETING_LOOP_GUARD.films} films`);
  const notes: string[] = [];
  try {
    const jobs = [...await pageJobs(port, env, p, notes),
      ...referenceJobs(refs, notes)];
    const made = await Promise.all(jobs.map((j) => one(env, port, j,
      notes)));
    const films = made.filter((f): f is MarketingSiteCheckFilm => !!f);
    const asked = 2 + refs.length;
    return { films, notes, check: verdict(films, asked) };
  } catch (e) {
    return noFilm("films not made: " + say(String((e as Error)?.message
      ?? ""), 150));
  }
}
