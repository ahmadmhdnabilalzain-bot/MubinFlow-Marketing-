// A made voice drives its shot. Once a speaking shot's voice is made
// and measured, the shot's length is fitted to it (`syncScenes`), the
// fit is gated (`gateNarration`), and the voice file is attached as
// the audio reference of the take that speaks it. A shot longer than
// the model's longest take is split into chained takes, each carrying
// its own slice of the voice: nothing is cut off.
import { splitTakes, takeLimits, type FilmTake } from "./film-chain";
import { gateNarration } from "./narration-gate";
import type { Receipt } from "./narration-types";
import { syncScenes, type Synced } from "./speech-fit";
import type { Storyboard } from "./storyboard-plan";
import type { VoiceJob } from "./storyboard-voice";

/** The part of a voice file one take speaks, in seconds. */
export type VoiceSlice = { file: string; from: number; to: number };

/** A take that carries the audio reference of its shot's voice. */
export type VoicedTake = FilmTake & { voice?: VoiceSlice };

/** A storyboard whose takes may carry a voice slice. */
export type VoicedBoard = Omit<Storyboard, "film">
  & { film: VoicedTake[] };

export type JoinOptions = {
  /** Seconds of room after the voice inside its shot; default 1. */
  padding?: number;
  /** Longest single take, seconds; default 8 (as `storyboard`). */
  maxTake?: number;
  model?: string; mode?: string;
  /** Where a shot's voice file is kept; default `voice/<shot>.mp3`. */
  fileOf?: (shot: string) => string;
};

export type JoinOut =
  | { ok: true; board: VoicedBoard; fits: Synced[]; receipt: Receipt }
  | { ok: false; message: string };

const ofShot = (take: string, shot: string) => take === shot
  || new RegExp(`^${shot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-t\\d+$`)
    .test(take);

const taken = (t: FilmTake) => t.trim ?? t.seconds;

function gate(b: Storyboard, jobs: VoiceJob[],
  measured: Record<string, number>, now: Synced[], padding: number) {
  const lines = jobs.map((j) => ({ id: j.shot,
    text: b.shots.find((s) => s.id === j.shot)!.line!.text }));
  const takes = jobs.map((j) => ({ line: j.shot, attempt: 1,
    measuredSeconds: measured[j.shot]! }));
  const shots = now.map((n) => ({ id: n.id, line: n.id, seconds: n.now }));
  return gateNarration(lines, takes, shots,
    { padding, slack: padding + 1 });
}

function slices(takes: FilmTake[], file: string, voice: number):
VoicedTake[] {
  let at = 0;
  return takes.map((t) => {
    const from = at; at += taken(t);
    return from >= voice ? t : { ...t, voice: { file, from,
      to: Math.min(at, voice) } };
  });
}

/** Fits every speaking shot of a storyboard to its measured voice.
 * `measured` holds the voice seconds read from each made file, by
 * shot id. Refuses, free, a voice that is missing, off its script's
 * time, or a shot that cannot be cut for the model. */
export function joinVoices(b: Storyboard, jobs: VoiceJob[],
  measured: Record<string, number>, o: JoinOptions = {}): JoinOut {
  const padding = o.padding ?? 1;
  const limits = takeLimits(o.model ?? "muse_video_2_0",
    o.mode ?? "generate");
  if (!limits) return { ok: false, message: "no length rule is held "
    + `for ${o.model ?? "muse_video_2_0"} (${o.mode ?? "generate"})` };
  const missing = jobs.filter((j) => !(measured[j.shot]! > 0));
  if (missing.length) return { ok: false, message: "no measured voice "
    + `for shot ${missing.map((j) => j.shot).join(", ")}` };
  const scenes = jobs.map((j) => ({ id: j.shot, text: "", seconds: b.film
    .filter((t) => ofShot(t.id, j.shot)).reduce((n, t) => n + taken(t), 0) }));
  const fits = syncScenes(scenes, measured, padding);
  const g = gate(b, jobs, measured, fits, padding);
  if (!g.ok) return { ok: false, message: g.message };
  const film = jobs.reduce((all, j) => {
    const mine = all.filter((t) => ofShot(t.id, j.shot));
    const { trim: _t, ...base } = mine[0]!;
    const seconds = fits.find((f) => f.id === j.shot)!.now;
    const cut = splitTakes({ ...base, id: j.shot, seconds },
      o.maxTake ?? 8, limits);
    const out = slices(cut, (o.fileOf ?? ((s) => `voice/${s}.mp3`))(j.shot),
      measured[j.shot]!);
    const at = all.indexOf(mine[0]!);
    return [...all.slice(0, at), ...out,
      ...all.slice(at).filter((t) => !ofShot(t.id, j.shot))];
  }, b.film as VoicedTake[]);
  return { ok: true, board: { ...b, film }, fits, receipt: g.receipt };
}
