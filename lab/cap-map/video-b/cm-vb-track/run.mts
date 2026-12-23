// Live proof of cm-vb-track (closes t28). Real code end to end: a made
// clip, the video-tools tracker (point and plane), the stored pin file,
// the studio track-pin component rendered over the clip, and a check of
// the rendered dot against the true centre. No model step, no fal call.
// Run from packages/studio with the family listed in families/index.ts:
//   npx tsx ../../lab/cap-map/video-b/cm-vb-track/run.mts
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pinFile, trackClip } from
  '../../../../packages/video-tools/src/track';
import { validateComposition, format } from
  '../../../../packages/studio/src/validate';
import { renderFile } from '../../../../packages/studio/src/render';

const HERE = import.meta.dirname;
const OUT = path.join(HERE, 'out');
const STUDIO = path.resolve(HERE, '../../../../packages/studio');
const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const FRAMES = 60;
const truth = JSON.parse(fs.readFileSync(path.join(OUT, 'truth.json'),
  'utf8')) as { centres: [number, number][] };
const log: string[] = [];
const say = (s: string): void => { log.push(s); console.log(s); };

const font = (id: string, lang: string, weight: number, file: string,
  scale = 1) => ({ id, lang, weight, scale,
  file: path.join(STUDIO, 'assets/fonts', file) });

function composition(text: { text: string; lang: string }, pin: string,
  color = '#ffffff', length = FRAMES) {
  return {
    canvas: { width: 1080, height: 1920, fps: 30, frames: length },
    safe: SAFE,
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'street', kind: 'footage',
      path: path.join(OUT, 'clip.mp4') }],
    tracks: [{ id: 'under', clips: [{ id: 'under', component: 'picture',
      from: 0, to: length - 1, layer: 0,
      props: { source: 'street', push: 1 } }] },
    { id: 'pin', clips: [{ id: 'pin', component: 'track-pin', from: 0,
      to: length - 1, layer: 5, props: { text, track: pin, color,
        dy: -120 } }] }],
    cues: [],
  };
}

const err = (a: number[], b: number[]): number =>
  Math.hypot((a[0] ?? 0) - (b[0] ?? 0), (a[1] ?? 0) - (b[1] ?? 0));

/** Centroid of pure-magenta pixels near the true centre, per frame. */
function dotCentres(mp4: string): ([number, number] | null)[] {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', mp4, '-f',
    'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
  const size = 1080 * 1920 * 3;
  return truth.centres.map(([tx, ty], f) => {
    const cx = tx * 2;
    const cy = ty * 2;
    let n = 0;
    let sx = 0;
    let sy = 0;
    for (let y = Math.round(cy) - 30; y <= cy + 30; y += 1) {
      for (let x = Math.round(cx) - 30; x <= cx + 30; x += 1) {
        const i = f * size + (y * 1080 + x) * 3;
        const r = raw[i] ?? 0;
        const g = raw[i + 1] ?? 0;
        const b = raw[i + 2] ?? 0;
        if (r > 170 && b > 170 && g < 120) { n += 1; sx += x; sy += y; }
      }
    }
    return n > 20 ? [sx / n, sy / n] : null;
  });
}

async function main(): Promise<void> {
  const [x0, y0] = truth.centres[0] as [number, number];
  const pt = await trackClip(path.join(OUT, 'clip.mp4'),
    { mode: 'point', at: [x0, y0], radius: 45 });
  const errs = pt.track.frames.map((f, i) => err([f.x ?? 1e9, f.y ?? 1e9],
    truth.centres[i] as number[]));
  say(`point: ${pt.track.frames.length} frames, verdict ${pt.verdict}, `
    + `found ${pt.foundFrames}, worst error ${Math.max(...errs).toFixed(3)}`
    + ` px, mean ${(errs.reduce((a, b) => a + b, 0) / errs.length)
      .toFixed(3)} px`);
  const q: [number, number][] = [[-60, -35], [60, -35], [60, 35], [-60, 35]]
    .map(([dx, dy]) => [x0 + (dx as number), y0 + (dy as number)]);
  const pl = await trackClip(path.join(OUT, 'clip.mp4'),
    { mode: 'plane', quad: q });
  const perr = pl.track.frames.map((f, i) => err([f.x ?? 1e9, f.y ?? 1e9],
    truth.centres[i] as number[]));
  say(`plane: verdict ${pl.verdict}, found ${pl.foundFrames}, centre `
    + `worst error ${Math.max(...perr).toFixed(3)} px`);
  fs.writeFileSync(path.join(OUT, 'track-point.json'),
    JSON.stringify(pt.track));
  fs.writeFileSync(path.join(OUT, 'track-plane.json'),
    JSON.stringify(pl.track));
  const pin = JSON.stringify(pinFile(pt.track));
  fs.writeFileSync(path.join(OUT, 'pin.json'), pin);

  const lost = await trackClip(path.join(OUT, 'clip-cover.mp4'),
    { mode: 'point', at: [x0, y0], radius: 45 });
  say(`covered clip: verdict ${lost.verdict}, lostAt ${lost.lostAt}, `
    + `found ${lost.foundFrames} of ${lost.track.frames.length}; `
    + `${lost.reason}`);
  const lostPin = JSON.stringify(pinFile(lost.track));
  const v = validateComposition(composition(
    { text: 'Dubai Mall', lang: 'en' }, lostPin));
  say(`covered clip pinned: ${v.ok ? 'ACCEPTED (wrong)' : 'refused'}`);
  if (!v.ok) for (const r of v.refusals) say(`  ${format(r)}`);

  const cases = [
    { id: 'en', text: { text: 'Dubai Mall', lang: 'en' } },
    { id: 'ar', text: { text: 'دبي مول', lang: 'ar' } }];
  for (const c of cases) {
    const file = path.join(OUT, `pin-${c.id}.json`);
    const mp4 = path.join(OUT, `pin-${c.id}.mp4`);
    fs.writeFileSync(file, JSON.stringify(composition(c.text, pin)));
    const r = await renderFile(file, mp4, { skipMeasure: false });
    say(`${c.id}: rendered ${r.frames} frames, ${r.bytes} bytes, `
      + `${r.seconds}s`);
    const mag = path.join(OUT, `pin-${c.id}-dot.json`);
    fs.writeFileSync(mag, JSON.stringify(composition(c.text, pin,
      '#ff00ff')));
    const probe = path.join(OUT, `probe-${c.id}.mp4`);
    await renderFile(mag, probe, { skipMeasure: true });
    const dots = dotCentres(probe);
    const e = dots.map((d, i) => (d ? err(d, (truth.centres[i] as number[])
      .map((t) => t * 2)) : null));
    const seen = e.filter((x): x is number => x !== null);
    say(`${c.id}: dot found in ${seen.length} of ${FRAMES} frames, `
      + `worst distance to the true centre ${Math.max(...seen).toFixed(2)}`
      + ` px of 1080 (the clip is 540 wide: ${(Math.max(...seen) / 2)
        .toFixed(2)} px of the clip)`);
    const pick = [0, 10, 20, 30, 40, 50, 59].map((n) => `eq(n\\,${n})`)
      .join('+');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf',
      `select='${pick}',scale=270:480,tile=7x1`, '-frames:v', '1',
      path.join(OUT, `pin-${c.id}-sheet.png`)]);
    fs.rmSync(probe);
  }
  fs.writeFileSync(path.join(OUT, 'run.log'), `${log.join('\n')}\n`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
