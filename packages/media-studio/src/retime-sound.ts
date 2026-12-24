// Sound events in a re-timing: an event with a `line` moves with its
// scene, keeping its place in the scene in proportion.
import { isObj, type Obj } from "./retime-plan";
import type { LineWindow, RetimeChange } from "./retime-types";

/** Moves the `soundEvents` that name a line; refuses by name any event
 * that would land outside the new film. */
export function moveSounds(c: Obj, wins: LineWindow[], fps: number,
  newFrames: number, report: RetimeChange[]): string[] {
  const list = Array.isArray(c.soundEvents) ? c.soundEvents : [];
  const refusals: string[] = [];
  const seconds = newFrames / fps;
  list.forEach((e, i) => {
    if (!isObj(e)) return;
    const w = wins.find((k) => k.line === e.line);
    // a sound tied to a clip moves with it; its end is still a time
    if (isObj(e.at) && w && typeof e.to === "number") {
      e.to = shift(w, e.to, fps);
    }
    if (typeof e.at !== "number") return;
    const id = `soundEvents[${i}] (${String(e.event)})`;
    const at = w ? shift(w, e.at, fps) : e.at;
    if (w && typeof e.to === "number") e.to = shift(w, e.to, fps);
    if (at < 0 || at >= seconds) {
      refusals.push(`${id} would land at ${at.toFixed(2)} s, outside the `
        + `film of ${seconds.toFixed(2)} s`);
    }
    report.push({ kind: w ? "sound" : "kept", id,
      ...(w ? { line: w.line } : {}),
      before: `${e.at.toFixed(3)} s`, after: `${at.toFixed(3)} s` });
    e.at = at;
  });
  return refusals;
}

/** A time in seconds of the old film, in the window of its line. */
function shift(w: LineWindow, seconds: number, fps: number): number {
  const ratio = (w.end - w.start) / w.oldLength;
  return (w.start + (seconds * fps - w.oldStart) * ratio) / fps;
}
