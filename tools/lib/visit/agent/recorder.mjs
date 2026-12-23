// The screen recorder (60 frames a second, with sound), still pictures
// and the proof that the card really draws what a person would see.
import { MODES, rect, SCREEN } from './screen.mjs';
import { drawRefusal } from './guards.mjs';
import { stamp } from './names.mjs';

const grab = (size, x = 0, y = 0) => ['-f', 'x11grab', '-video_size',
  size, '-i', `:99+${x},${y}`];

/** The ffmpeg call of a recording of `mode` into `file`. */
export function recordArgs(mode, file) {
  const r = rect(mode);
  return ['-v', 'error', '-y', '-thread_queue_size', '1024',
    '-framerate', '60', ...grab(`${r.w}x${r.h}`),
    '-thread_queue_size', '1024', '-f', 'pulse', '-i', 'visit.monitor',
    '-c:v', 'libx264', '-preset', 'superfast', '-crf', '21',
    '-maxrate', '30M', '-bufsize', '60M', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', file];
}

/** A picture of the page now, `width` pixels wide. */
export function lookArgs(mode, width, file) {
  const r = rect(mode);
  return ['-v', 'error', '-y', '-draw_mouse', MODES[mode].touch ? '0' : '1',
    ...grab(`${r.w}x${r.h}`), '-frames:v', '1', '-vf',
    `scale=${width}:-2`, '-q:v', '3', file];
}

/** New frames a second that reach the screen: the light page writes its
 * frame number into its own pixels, read back from the screen. */
export async function shownRate(m, seconds = 3) {
  const file = `${m.dir}/shown.raw`;
  await m.x.run('ffmpeg', ['-v', 'error', '-y', '-framerate', '60',
    ...grab('2x2', 100, 100), '-t', String(seconds), '-pix_fmt', 'rgb24',
    '-f', 'rawvideo', file]);
  const d = await m.read(file);
  let shown = 0;
  let last = '';
  for (let i = 0; i + 3 <= d.length; i += 12) {
    const now = `${d[i]},${d[i + 1]}`;
    if (now !== last) shown += 1;
    last = now;
  }
  return Math.round(shown / seconds);
}

export function recorder(m) {
  let now = null;
  async function start() {
    if (now) throw new Error(`already recording ${now.name}`);
    if (m.closing?.()) {
      throw new Error('this machine is near its 4 hours: start another');
    }
    const n = String(m.count += 1).padStart(3, '0');
    const name = `rec-${stamp(m.clock())}-${m.lane}-${n}-${m.mode}`;
    const file = `${m.dir}/${name}.mp4`;
    const child = m.x.spawn('ffmpeg', recordArgs(m.mode, file));
    now = { name: `${name}.mp4`, child, at: m.clock() };
    // listed from its first frame: whatever happens, it is not forgotten
    m.unfetched?.add(now.name);
    const mine = now;
    child.done.then(() => {
      if (now !== mine || mine.stopping) return;
      now = null;
      m.copy?.add(mine.name);
    });
    return { recording: now.name, size: rect(m.mode) };
  }
  /** A second stop while one is finalising is that same stop. */
  function stop() {
    if (!now) {
      return Promise.reject(new Error('nothing is being recorded'));
    }
    now.stopping ??= finish(now);
    return now.stopping;
  }
  async function finish({ name, child, at }) {
    child.stdin.write('q');
    const code = await child.done;
    now = null;
    m.copy?.add(name);
    const file = `${m.dir}/${name}`;
    const seconds = Math.round(Number(await m.x.run('ffprobe', ['-v',
      'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])));
    const asked = Math.round((m.clock() - at) / 1000);
    if (code !== 0 || !(seconds > 0)) {
      throw new Error(`${name}: the recorder failed (exit ${code}); `
        + `${seconds || 0} of ${asked} s were written`);
    }
    return { recording: name, seconds, askedSeconds: asked,
      bytes: await m.size(file) };
  }
  return { start, stop, on: () => now?.name ?? null };
}

/** The renderer, the page's frame rate and the screen's: the proof. */
export async function proof(m, lightPage) {
  const before = await m.evaluate('location.href');
  await m.go(lightPage);
  await m.sleep(5000);
  const renderer = await m.renderer();
  const fps = await m.fps();
  const shown = await shownRate(m);
  if (/^https?:/.test(before) && before !== lightPage) await m.go(before);
  const refusal = drawRefusal({ renderer, fps, shown });
  return { renderer, fps, shown, screen: SCREEN, refusal };
}
