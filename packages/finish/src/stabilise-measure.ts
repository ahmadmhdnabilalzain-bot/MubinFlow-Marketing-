// Shake, measured from pixels: the shift between each pair of
// neighbouring frames is found by trying whole-pixel shifts and
// keeping the one with the least mean absolute difference; the
// camera path is the running sum of those shifts, and the shake is
// how far the path strays from its own moving average (RMS, as a
// percent of the frame width so the figure does not depend on size).

/** Best (dx, dy) such that b(x+dx, y+dy) matches a(x, y), within
 * `reach` pixels; centre region only. */
export function shiftBetween(a: Buffer, b: Buffer, w: number, h: number,
  reach: number): [number, number] {
  let best = Infinity;
  let at: [number, number] = [0, 0];
  const step = 2;
  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      let sum = 0, n = 0;
      for (let y = reach; y < h - reach; y += step) {
        for (let x = reach; x < w - reach; x += step) {
          sum += Math.abs(a[y * w + x]! - b[(y + dy) * w + x + dx]!);
          n++;
        }
      }
      const cost = sum / n + 0.01 * (Math.abs(dx) + Math.abs(dy));
      if (cost < best) { best = cost; at = [dx, dy]; }
    }
  }
  return at;
}

/** The camera path: one (x, y) per frame, the first at the origin. */
export function pathOf(frames: Buffer[], w: number, h: number,
  reach: number): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  for (let i = 1; i < frames.length; i++) {
    const [dx, dy] = shiftBetween(frames[i - 1]!, frames[i]!, w, h, reach);
    const [px, py] = out[i - 1]!;
    out.push([px + dx, py + dy]);
  }
  return out;
}

/** RMS distance of the path from its moving average over `window`
 * frames, as a percent of the frame width. */
export function shakeOf(path: [number, number][], w: number,
  window = 9): number {
  if (path.length < 3) return 0;
  const half = Math.floor(window / 2);
  let sum = 0;
  for (let i = 0; i < path.length; i++) {
    const lo = Math.max(0, i - half);
    const hi = Math.min(path.length - 1, i + half);
    let mx = 0, my = 0;
    for (let k = lo; k <= hi; k++) { mx += path[k]![0]; my += path[k]![1]; }
    const n = hi - lo + 1;
    sum += (path[i]![0] - mx / n) ** 2 + (path[i]![1] - my / n) ** 2;
  }
  return Math.sqrt(sum / path.length) / w * 100;
}
