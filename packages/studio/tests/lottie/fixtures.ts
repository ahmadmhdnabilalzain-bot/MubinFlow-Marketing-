// A small Lottie file written in this repository for the tests and the
// live proof: a red disc that grows from half to full size in 30 frames
// and holds, on a transparent 400 x 400 canvas. No third-party file.
type Doc = Record<string, unknown>;

const still = (k: number | number[]) => ({ a: 0, k });
const ramp = (from: number[], to: number[], end: number) => ({ a: 1, k: [
  { t: 0, s: from, i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] } },
  { t: end, s: to }] });

export function badge(over: Doc = {}): Doc {
  const disc = { ty: 4, nm: 'disc', ind: 1, ip: 0, op: 60, st: 0, ao: 0,
    ks: { o: still(100), r: still(0), p: still([200, 200, 0]),
      a: still([0, 0, 0]), s: ramp([50, 50, 100], [100, 100, 100], 30) },
    shapes: [{ ty: 'gr', nm: 'group', it: [
      { ty: 'el', nm: 'circle', p: still([0, 0]), s: still([300, 300]) },
      { ty: 'fl', nm: 'fill', c: still([1, 0, 0, 1]), o: still(100) },
      { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]),
        r: still(0), o: still(100) }] }] };
  return { v: '5.7.0', fr: 30, ip: 0, op: 60, w: 400, h: 400, nm: 'badge',
    ddd: 0, assets: [], layers: [disc], ...over };
}

/** A layer of any kind, to test what the probe lists. */
export const layer = (extra: Doc): Doc => ({ ip: 0, op: 60, st: 0, ao: 0,
  ind: 2, nm: 'extra', ks: { o: still(100), r: still(0),
    p: still([0, 0, 0]), a: still([0, 0, 0]), s: still([100, 100, 100]) },
  ...extra });
