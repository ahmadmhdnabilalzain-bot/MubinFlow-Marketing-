// Screen a film for photosensitive flashes (WCAG 2.2, criterion 2.3.1).
// Usage: node flash-screen.mjs film.mp4 [fps]
// It asks ffmpeg for the average luma of each frame (signalstats), turns
// it into approximate relative luminance, counts changes of 0.10 or more
// where the darker frame is below 0.80, and reports the worst count of
// flashes (a pair of opposing changes) in any one second. A screen, not a
// certification: a film that is flagged, or shows fast flashing, strobes
// or saturated red, is remade without them and screened again.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export function luminance(yavg) {
  const v = Math.max(0, (yavg - 16) / 219);
  return v ** 2.4;
}

export function screen(yavgSeries, fps = 25) {
  const L = yavgSeries.map(luminance);
  const changes = [];
  for (let i = 1; i < L.length; i += 1) {
    const d = L[i] - L[i - 1];
    if (Math.abs(d) >= 0.10 && Math.min(L[i], L[i - 1]) < 0.80) {
      changes.push({ at: i, up: d > 0 });
    }
  }
  const win = Math.max(1, Math.round(fps));
  let worst = 0;
  for (let s = 0; s < L.length; s += 1) {
    const inWin = changes.filter((c) => c.at >= s && c.at < s + win);
    let flashes = 0;
    for (let k = 1; k < inWin.length; k += 1) {
      if (inWin[k].up !== inWin[k - 1].up) { flashes += 1; k += 1; }
    }
    worst = Math.max(worst, flashes);
  }
  return { frames: L.length, changes: changes.length, worst,
    verdict: worst > 3 ? 'FLAG' : 'pass' };
}

export function readYavg(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf',
    'scale=320:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:'
    + 'file=-', '-an', '-f', 'null', '-'],
  { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  if (r.error || r.status !== 0) {
    throw new Error('ffmpeg did not finish the film: no verdict');
  }
  const m = [...r.stdout.matchAll(/YAVG=([0-9.]+)/g)];
  if (!m.length) throw new Error('ffmpeg returned no luma values');
  return m.map((x) => Number(x[1]));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [file, fps] = process.argv.slice(2);
  if (!file) { console.error('usage: flash-screen.mjs film.mp4 [fps]');
    process.exit(2); }
  const r = screen(readYavg(file), Number(fps) || 25);
  console.log(JSON.stringify(r));
  process.exit(r.verdict === 'pass' ? 0 : 1);
}
