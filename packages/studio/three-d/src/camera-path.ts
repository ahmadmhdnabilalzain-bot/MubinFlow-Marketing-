// A spline camera path: the camera passes through every key at its
// time, with the speed eased in and out. Pure arithmetic, no clock, no
// random: the same keys give the same frames each run.
type V3 = [number, number, number];

export interface PathKey { at: number; position: V3; lookAt: V3 }
export interface PathOpts { keys: PathKey[]; ends: "eased" | "constant" }

/** Tangent at key i (units per second): central difference over the
 * neighbours' times; the first and last keys are still when eased. */
function tangent(v: V3[], t: number[], i: number, eased: boolean): V3 {
  const n = v.length;
  if (i === 0 || i === n - 1) {
    if (eased) return [0, 0, 0];
    const [a, b] = i === 0 ? [0, 1] : [n - 2, n - 1];
    const h = t[b]! - t[a]!;
    return [0, 1, 2].map((k) => (v[b]![k]! - v[a]![k]!) / h) as V3;
  }
  const h = t[i + 1]! - t[i - 1]!;
  return [0, 1, 2].map((k) => (v[i + 1]![k]! - v[i - 1]![k]!) / h) as V3;
}

function hermite(v: V3[], t: number[], m: V3[], sec: number): V3 {
  const last = v.length - 1;
  if (sec <= t[0]!) return v[0]!;
  if (sec >= t[last]!) return v[last]!;
  let i = 0;
  while (sec > t[i + 1]!) i++;
  const h = t[i + 1]! - t[i]!, s = (sec - t[i]!) / h;
  const s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s;
  const h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  return [0, 1, 2].map((k) => h00 * v[i]![k]! + h10 * h * m[i]![k]!
    + h01 * v[i + 1]![k]! + h11 * h * m[i + 1]![k]!) as V3;
}

function track(pts: V3[], times: number[], eased: boolean) {
  const m = pts.map((_, i) => tangent(pts, times, i, eased));
  return (sec: number) => hermite(pts, times, m, sec);
}

/** The camera at `sec`: position and look-at point. */
export function pathSampler(o: PathOpts): (sec: number) =>
  { position: V3; lookAt: V3 } {
  const times = o.keys.map((k) => k.at), eased = o.ends === "eased";
  const pos = track(o.keys.map((k) => k.position), times, eased);
  const look = track(o.keys.map((k) => k.lookAt), times, eased);
  return (sec) => ({ position: pos(sec), lookAt: look(sec) });
}

/** Reasons a path cannot be flown, in words a writer can act on. */
export function pathRefusals(keys: { at: number; position: V3;
  lookAt?: V3 | string | undefined }[], seconds: number,
  ids: Set<string>, point?: (l: V3 | string | undefined) => V3 | undefined,
): string[] {
  const out: string[] = [];
  keys.forEach((k, i) => {
    if (i > 0 && k.at <= keys[i - 1]!.at) {
      out.push(`camera.path: key ${i + 1} is at ${k.at} s, not after `
        + `key ${i} (${keys[i - 1]!.at} s); times must increase`);
    }
    if (k.at > seconds) {
      out.push(`camera.path: key ${i + 1} is at ${k.at} s, after the `
        + `shot ends at ${seconds} s`);
    }
    if (typeof k.lookAt === "string" && !ids.has(k.lookAt)) {
      out.push(`camera.path: key ${i + 1} looks at "${k.lookAt}", `
        + "which is not an object in the shot");
    }
    const target = point ? point(k.lookAt)
      : Array.isArray(k.lookAt) ? k.lookAt : undefined;
    if (target && target.every((v, j) => v === k.position[j])) {
      out.push(`camera.path: key ${i + 1} has the camera on its own `
        + "look-at point");
    }
  });
  return out;
}
