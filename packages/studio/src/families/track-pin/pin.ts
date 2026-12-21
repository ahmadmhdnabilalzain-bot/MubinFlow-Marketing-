// The stored track a pin reads, and the sums that turn it into canvas
// positions. A lost frame is null and stays null: nothing here fills a
// gap, smooths across it or holds the last position.
export interface PinTrack {
  width: number;
  height: number;
  fps: number;
  points: ReadonlyArray<readonly [number, number] | null>;
}

export type Read = { pin: PinTrack } | { fault: string };

const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);

function pointOf(v: unknown, i: number): readonly [number, number] | null
  | string {
  if (v === null) return null;
  if (!Array.isArray(v) || v.length !== 2 || !v.every(isNum)) {
    return `point ${i} must be [x, y] or null`;
  }
  return [v[0] as number, v[1] as number];
}

/** Read the stored track (JSON text); a fault is a sentence. */
export function readPin(json: string): Read {
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(json) as Record<string, unknown>;
  } catch {
    return { fault: 'the track is not valid JSON; use the file '
      + 'video-tools pinFile writes' };
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { fault: 'the track must be an object with width, height, fps '
      + 'and points; use the file video-tools pinFile writes' };
  }
  for (const k of ['width', 'height', 'fps']) {
    if (!isNum(raw[k]) || (raw[k] as number) <= 0) {
      return { fault: `the track needs a positive "${k}"` };
    }
  }
  if (!Array.isArray(raw.points) || raw.points.length === 0) {
    return { fault: 'the track needs a "points" list, one entry a frame' };
  }
  const points: (readonly [number, number] | null)[] = [];
  for (const [i, v] of (raw.points as unknown[]).entries()) {
    const q = pointOf(v, i);
    if (typeof q === 'string') return { fault: q };
    points.push(q);
  }
  return { pin: { width: raw.width as number, height: raw.height as number,
    fps: raw.fps as number, points } };
}

/** Position on the track of a clip frame; null when lost or off the end. */
export function pointAt(
  pin: PinTrack, trackFrom: number, frame: number,
): readonly [number, number] | null {
  return pin.points[trackFrom + frame] ?? null;
}

/** Track pixels to canvas pixels (same picture, so one scale). */
export function toCanvas(
  pin: PinTrack, pt: readonly [number, number], canvasWidth: number,
): [number, number] {
  const k = canvasWidth / pin.width;
  return [pt[0] * k, pt[1] * k];
}

/** First clip frame the track cannot place, with the reason. */
export function firstGap(
  pin: PinTrack, trackFrom: number, frames: number,
): { frame: number; why: string } | null {
  for (let f = 0; f < frames; f += 1) {
    const i = trackFrom + f;
    if (i >= pin.points.length) {
      return { frame: f, why: `the track ends at frame ${pin.points.length}`
        + ' of the clip it was made on' };
    }
    if (pin.points[i] === null) {
      return { frame: f, why: 'the track was lost there' };
    }
  }
  return null;
}

/** Centre of a box of this size moved to stay inside [lo, hi]. A box
 * wider than the zone is centred in it, not pushed to one edge. */
export function keepInside(
  c: number, size: number, lo: number, hi: number,
): number {
  if (size >= hi - lo - 1e-6) return (lo + hi) / 2;
  return Math.min(hi - size / 2, Math.max(lo + size / 2, c));
}
