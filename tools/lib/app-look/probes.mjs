// What only a running page can show: what still moves, whether the
// keyboard can be followed, and how fast the moving parts draw.

/** Animations running now. */
export const moving = (page) => page.evaluate(() => document.getAnimations()
  .filter((a) => a.playState === 'running').length);

/** Controls reached by Tab that show nothing when focused. It tabs 120
 * times at most, which is past every control of any screen here. */
export async function keyboard(page, steps = 120) {
  const unseen = [];
  let reached = 0;
  for (let i = 0; i < steps; i += 1) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      const el = document.activeElement;
      // a frame shows focus inside its own page, out of our reach
      if (!el || el === document.body || el.closest('nextjs-portal')
        || /^(NEXTJS-PORTAL|IFRAME)$/.test(el.tagName)) return null;
      const look = (n) => (n ? ['outlineStyle', 'outlineWidth',
        'outlineColor', 'boxShadow', 'borderColor', 'backgroundColor',
        'textDecorationLine'].map((k) => getComputedStyle(n)[k]).join()
        : '');
      // seen when the control, or what wraps it, changes with focus
      const on = look(el) + look(el.parentElement);
      el.blur();
      const off = look(el) + look(el.parentElement);
      el.focus({ preventScroll: true });
      return { seen: on !== off,
        what: `${el.tagName.toLowerCase()} "${(el.innerText
          || el.getAttribute('aria-label') || el.getAttribute('name') || '')
          .slice(0, 30)}"` };
    });
    if (!at) continue;
    reached += 1;
    if (!at.seen) unseen.push(at.what);
  }
  return { reached, unseen: [...new Set(unseen)] };
}

/** Frames a second over 1.5 s, as this machine draws them. */
export const framesPerSecond = (page) => page.evaluate(() => new Promise(
  (done) => {
    let n = 0;
    const t0 = performance.now();
    const tick = (t) => {
      n += 1;
      if (t - t0 < 1500) requestAnimationFrame(tick);
      else done(Math.round((n * 1000) / (t - t0)));
    };
    requestAnimationFrame(tick);
  }));
