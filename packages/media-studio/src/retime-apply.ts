// Applies a plan: moves scenes, captions, joins and sound events to
// the frames their script lines now own, and says what moved.
import { anchorsOf, clipsOf, isObj, type Obj } from "./retime-plan";
import type { LineWindow, RetimeChange } from "./retime-types";

const span = (a: number, b: number) => `${a}-${b}`;

/** Maps a frame of the old film into the window of its line. */
const mapFrame = (w: LineWindow, x: number) =>
  w.start + (x - w.oldStart) * ((w.end - w.start) / w.oldLength);

/** Moves the clips of anchored lines; captions' words scale with their
 * clip. Returns the old and new first frame of each moved clip. */
export function moveClips(c: Obj, wins: LineWindow[], report: RetimeChange[]):
Map<string, LineWindow> {
  const anchors = anchorsOf(c);
  const byClip = new Map<string, LineWindow>();
  for (const clip of clipsOf(c)) {
    const w = wins.find((k) => k.line === anchors[String(clip.id)]);
    if (!w) continue;
    byClip.set(String(clip.id), w);
    const from = clip.from as number;
    const to = clip.to as number;
    const a = Math.round(mapFrame(w, from));
    const b = Math.max(a, Math.round(mapFrame(w, to + 1)) - 1);
    const caption = isObj(clip.props) && Array.isArray(clip.props.words);
    if (caption) scaleWords(clip, (b + 1 - a) / (to + 1 - from));
    clip.from = a;
    clip.to = b;
    report.push({ kind: caption ? "caption" : "scene", id: String(clip.id),
      line: w.line, before: span(from, to), after: span(a, b) });
  }
  return byClip;
}

/** Caption words are local frames: they scale with their clip. */
function scaleWords(clip: Obj, ratio: number) {
  const props = clip.props as Obj;
  const last = Math.round(((clip.to as number) + 1 - (clip.from as number))
    * ratio) - 1;
  props.words = (props.words as Obj[]).map((w) => {
    const from = Math.round((w.from as number) * ratio);
    const to = Math.round(((w.to as number) + 1) * ratio) - 1;
    return { ...w, from, to: Math.max(from, Math.min(last, to)) };
  });
}

/** Clips that follow no line: unmoved, except a clip spanning the whole
 * old film, which keeps spanning the new one. */
export function keepClips(c: Obj, byClip: Map<string, LineWindow>,
  oldFrames: number, newFrames: number, report: RetimeChange[]) {
  for (const clip of clipsOf(c)) {
    if (byClip.has(String(clip.id))) continue;
    const spans = clip.from === 0 && clip.to === oldFrames - 1;
    const before = span(clip.from as number, clip.to as number);
    if (spans) clip.to = newFrames - 1;
    report.push(spans
      ? { kind: "film", id: String(clip.id), before,
        after: span(0, newFrames - 1) }
      : { kind: "kept", id: String(clip.id), before, after: before });
  }
}

/** A join follows the clip that comes in; the clip going out is held
 * to the end of the join, as the studio requires. */
export function moveJoins(c: Obj, byClip: Map<string, LineWindow>,
  newFrames: number, report: RetimeChange[]) {
  const joins = Array.isArray(c.joins) ? c.joins.filter(isObj) : [];
  for (const j of joins) {
    const w = byClip.get(String(j.in));
    if (!w) continue;
    const at = Math.min(newFrames - 1,
      Math.max(0, Math.round(mapFrame(w, j.at as number))));
    report.push({ kind: "join", id: String(j.id), line: w.line,
      before: String(j.at), after: String(at) });
    j.at = at;
    holdOut(c, j, Math.min(newFrames - 1, at + (j.frames as number) - 1),
      report);
  }
}

function holdOut(c: Obj, join: Obj, last: number, report: RetimeChange[]) {
  const out = clipsOf(c).find((k) => k.id === join.out);
  if (!out || (out.to as number) >= last) return;
  out.to = last;
  const row = report.find((r) => r.id === String(out.id));
  if (row) row.after = span(out.from as number, last);
}

/** Camera moves and finish steps carry no anchor: named, not moved. */
export function keepTimed(c: Obj, report: RetimeChange[]) {
  const cam = isObj(c.camera) && Array.isArray(c.camera.moves)
    ? c.camera.moves : [];
  const fin = Array.isArray(c.finish) ? c.finish : [];
  for (const m of [...cam, ...fin]) {
    if (!isObj(m) || typeof m.from !== "number") continue;
    const at = span(m.from, Number(m.to ?? m.from));
    report.push({ kind: "kept", id: String(m.id), before: at, after: at });
  }
}
