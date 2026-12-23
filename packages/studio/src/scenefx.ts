// The scene-level kinds at a frame: the camera and the joins turned
// into box effects per clip, and the nodes a join draws over both.
import { joinOf, moveOf } from './registry';
import { resolveJoinProps, type JoinEnv } from './join';
import {
  cameraBox, combineStates, resolveMoveProps, type CameraState,
} from './camera';
import { combineBoxes, type BoxEffect } from './box';
import { clamp } from './easing';
import type { Composition } from './schema';
import type { StudioNode } from './node';

/** Progress of frame f across a window of `frames` frames from `at`. */
export const windowProgress = (f: number, at: number, frames: number)
  : number => clamp((f - at) / Math.max(1, frames - 1), 0, 1);

/** The camera at a frame: every move whose window holds it, combined. */
export function cameraAt(c: Composition, frame: number): CameraState {
  const states = c.camera.moves.flatMap((m) => {
    const def = moveOf(m.kind);
    // A shutter sample belongs to the frame it rounds to (see clipLive).
    const whole = Math.round(frame);
    if (!def || whole < m.from || whole > m.to) return [];
    const frames = m.to - m.from + 1;
    const env = { fps: c.canvas.fps, canvas: c.canvas, safe: c.safe,
      frames };
    return [def.at(resolveMoveProps(def, m.props),
      windowProgress(Math.min(Math.max(frame, m.from), m.to), m.from,
        frames), env)];
  });
  return combineStates(states);
}

export interface JoinFrame {
  boxes: Map<string, BoxEffect[]>;
  over: { id: string; nodes: StudioNode[] }[];
}

/** What each join does at a frame. A clip is held at the join's first
 * state until the window opens and at its last state after it closes,
 * so a clip that enters never shows before its window. */
export function joinsAt(c: Composition, frame: number): JoinFrame {
  const boxes = new Map<string, BoxEffect[]>();
  const over: JoinFrame['over'] = [];
  const add = (id: string, b: BoxEffect) =>
    boxes.set(id, [...(boxes.get(id) ?? []), b]);
  for (const j of c.joins) {
    const def = joinOf(j.kind);
    if (!def) continue;
    const env: JoinEnv = { fps: c.canvas.fps, canvas: c.canvas,
      safe: c.safe, frames: j.frames };
    const r = def.apply(resolveJoinProps(def, j.props),
      windowProgress(frame, j.at, j.frames), env);
    add(j.out, r.out);
    add(j.in, r.in);
    const whole = Math.round(frame);
    if (r.over && whole >= j.at && whole <= j.at + j.frames - 1) {
      over.push({ id: j.id, nodes: r.over });
    }
  }
  return { boxes, over };
}

/** The box of every clip: camera first, then joins in listed order. */
export function boxesAt(c: Composition, frame: number)
  : Map<string, BoxEffect | null> {
  const cam = cameraAt(c, frame);
  const fx = joinsAt(c, frame);
  const out = new Map<string, BoxEffect | null>();
  for (const t of c.tracks) {
    const camBox = cameraBox(cam, t.depth, t.fixed, c.canvas.width);
    for (const clip of t.clips) {
      out.set(clip.id, combineBoxes([...(camBox ? [camBox] : []),
        ...(fx.boxes.get(clip.id) ?? [])]));
    }
  }
  return out;
}
