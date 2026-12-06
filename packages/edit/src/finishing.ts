// The finishing engine: what makes a cut and its colour. The interface
// is small (conform, grade, stabilise, render, with before and after
// frames returned) so that the engine for professional software is a
// new file and nothing else changes. The one engine here is FFmpeg's,
// and it is a DRAFT engine: it is for stills, drafts and checking the
// edit; its grade, stabilising and denoising are not offered as
// finished work and the answers say so.
import fs from "node:fs";
import path from "node:path";
import { conformClip } from "./conform";
import { layout } from "./layout";
import { renderTimeline, type Refused, type Rendered, type RenderOptions }
  from "./render";
import { tryChange, type Change } from "./review";
import type { Clip, Timeline } from "./timeline";

export type EngineInfo = { id: string; tier: "draft" | "professional";
  note: string };

export type Env = { base: string; work: string };

export interface FinishingEngine {
  info: EngineInfo;
  /** Each clip made ready: cut, repaired, graded, speed-changed. */
  conform(t: Timeline, e: Env): Promise<Map<string, string>>;
  /** A change to a clip, shown against the clip as it was. `whole` is
   * the film the "after" is cut in, for a change to the film. */
  change(t: Timeline, e: Env, clip: string, patch: Partial<Clip>,
    whole?: Timeline): Promise<Change>;
  grade(t: Timeline, e: Env, clip: string, grade: Clip["grade"]):
  Promise<Change>;
  stabilise(t: Timeline, e: Env, clip: string, smoothing?: number):
  Promise<Change>;
  render(t: Timeline, o: RenderOptions): Promise<Rendered | Refused>;
}

export const DRAFT_NOTE = "FFmpeg draft engine: for stills, drafts and "
  + "checking the edit. Its grade, stabilising and denoising are not "
  + "finished work; the finish is made by the professional engine.";

/** The FFmpeg engine, marked as a draft. */
export const draftEngine: FinishingEngine = {
  info: { id: "ffmpeg-draft", tier: "draft", note: DRAFT_NOTE },
  async conform(t, e) {
    const dir = path.join(e.work, "conformed");
    fs.mkdirSync(dir, { recursive: true });
    const out = new Map<string, string>();
    for (const p of layout(t)) {
      const src = t.sources.find((s) => s.id === p.clip.source);
      out.set(p.clip.id, await conformClip(t, p, path.resolve(e.base,
        src?.path ?? ""), dir));
    }
    return out;
  },
  change: (t, e, clip, patch, whole) => tryChange(t, e.base, e.work,
    clip, patch, whole ?? t),
  grade(t, e, clip, grade) {
    return this.change(t, e, clip, grade ? { grade } : {});
  },
  stabilise(t, e, clip, smoothing = 12) {
    const c = (t.tracks.find((x) => x.kind === "video")?.items ?? [])
      .find((x) => x.id === clip) as Clip | undefined;
    return this.change(t, e, clip, { fix: { ...c?.fix,
      stabilise: { smoothing, zoom: 0 } } });
  },
  async render(t, o) {
    const r = await renderTimeline(t, o);
    return r.ok ? { ...r, engine: this.info } : r;
  },
};
