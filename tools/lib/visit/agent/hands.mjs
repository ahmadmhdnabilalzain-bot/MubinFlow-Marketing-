// The visitor's hand. The real pointer moves (so it is seen and
// recorded), with an eased path; a phone is touched instead. `m.x.run`
// runs a program on the screen, `m.send` speaks to the page.
export const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const TICK = 16;

/** The points of an eased path, one for each screen frame. */
export function path(from, to, ms) {
  const n = Math.max(2, Math.round(ms / TICK));
  return Array.from({ length: n }, (_, i) => {
    const k = ease((i + 1) / n);
    return { x: Math.round(from.x + (to.x - from.x) * k),
      y: Math.round(from.y + (to.y - from.y) * k) };
  });
}

/** How long a person takes to reach a point this far away. */
export const reach = (from, to) => Math.round(Math.min(1200,
  250 + Math.hypot(to.x - from.x, to.y - from.y) * 0.5));

/** Moves the pointer along the path in one run of xdotool. */
export async function glide(m, to, ms) {
  const from = m.pointer;
  const steps = path(from, to, ms ?? reach(from, to));
  const args = steps.flatMap((p) => ['mousemove', String(p.x),
    String(p.y), 'sleep', String(TICK / 1000)]);
  await m.x.run('xdotool', args);
  m.pointer = to;
}

const touch = (m, type, p) => m.send('Input.dispatchTouchEvent', {
  type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });

/** A finger along a path, in page pixels. */
export async function swipe(m, from, to, ms) {
  await touch(m, 'touchStart', from);
  for (const p of path(from, to, ms)) {
    await touch(m, 'touchMove', p);
    await m.sleep(TICK);
  }
  await touch(m, 'touchEnd');
}

export async function tap(m, p, holdMs = 80) {
  await touch(m, 'touchStart', p);
  await m.sleep(holdMs);
  await touch(m, 'touchEnd');
}

export async function press(m, holdMs = 90) {
  await m.x.run('xdotool', ['mousedown', '1']);
  await m.sleep(holdMs);
  await m.x.run('xdotool', ['mouseup', '1']);
}

export async function drag(m, to, ms) {
  await m.x.run('xdotool', ['mousedown', '1']);
  try { await glide(m, to, ms); } finally {
    await m.x.run('xdotool', ['mouseup', '1']);
  }
}

/** A wheel turn of `dy` page pixels, eased over `ms` as one motion. */
export async function wheel(m, { dy, dx = 0, at, ms }) {
  const n = Math.max(2, Math.round(ms / TICK));
  let done = 0;
  for (let i = 1; i <= n; i++) {
    const k = ease(i / n);
    await m.send('Input.dispatchMouseEvent', { type: 'mouseWheel',
      x: at.x, y: at.y, deltaY: dy * (k - done), deltaX: dx * (k - done) });
    done = k;
    await m.sleep(TICK);
  }
}
