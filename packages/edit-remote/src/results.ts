// What comes back from a pod: the reads (made again where one drops,
// the work is paid), and the measures of the finished film.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { layout, totalFrames } from "../../edit/src/layout";
import { loudnessOf } from "../../edit/src/probe";
import type { EngineTag, Rendered, RenderOptions }
  from "../../edit/src/render";
import type { Timeline } from "../../edit/src/timeline";
import type { Gateway } from "./gateway";

export type Ran = { ok: true; report: Record<string, unknown>;
  film: string | null; stills: string[]; remote: Record<string, unknown> };

/** A read that may be made again: the pod's work is already paid. */
export async function again<T>(o: { sleep?: (ms: number) => Promise<void> },
  read: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await read();
    } catch (e) {
      if (i >= 3) throw e;
      await (o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))))(
        1000 * 2 ** i);
    }
  }
}

export async function fetchResults(gw: Gateway, ro: RenderOptions, id: string,
  stills: number[], remote: Record<string, unknown>,
  fetched?: (ran: Ran) => void): Promise<Ran> {
  const grab = async (name: string) => {
    const d = await gw.get(`jobs/${id}/out/${name}`);
    if (!d) throw new Error(`result ${name} is missing`);
    const f = path.join(ro.work, name);
    fs.writeFileSync(f, d);
    return f;
  };
  const rep = JSON.parse(fs.readFileSync(await grab("report.json"),
    "utf8"));
  const names = stills.map((f) => `still-${String(f).padStart(5, "0")}.png`);
  const files = await Promise.all(names.map(grab));
  const film = stills.length ? null : await grab("film.mp4");
  const ran: Ran = { ok: true, report: rep, film, stills: files, remote };
  fetched?.(ran);
  return ran;
}

export async function finish(t: Timeline, ro: RenderOptions, a: Ran, x: {
  draft: boolean; stills: number[]; info: EngineTag }): Promise<Rendered> {
  const fps = t.canvas.fps;
  const total = totalFrames(t);
  const plan = layout(t).map((p) => ({ clip: p.clip.id,
    startSec: p.start / fps, seconds: p.frames / fps }));
  const base = { frames: total, seconds: total / fps,
    width: t.canvas.width, height: t.canvas.height, fps };
  const report = { ...a.report, remote: a.remote, engine: x.info };
  if (!a.film) return { ok: true, mode: "stills", engine: x.info,
    draft: false, report, file: null, plan, frames: a.stills.map((p, i) =>
      ({ path: p, atMs: Math.round(((x.stills[i] as number) - 1) / fps
        * 1000) })), measures: { ...base, bytes: null,
      loudnessLufs: null, sha256: null } };
  const l = await loudnessOf(a.film);
  return { ok: true, mode: ro.mode, engine: x.info, draft: x.draft,
    report, file: a.film, frames: [], plan, measures: { ...base,
      bytes: fs.statSync(a.film).size, loudnessLufs: l?.integrated ?? null,
      sha256: createHash("sha256").update(fs.readFileSync(a.film))
        .digest("hex") } };
}
