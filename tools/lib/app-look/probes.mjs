// What only a running page can show: what still moves, whether the
// keyboard can be followed, and how fast the moving parts draw.

/** Animations running now. */
export const moving = (page) => page.evaluate(() => document.getAnimations()
  .filter((a) => a.playState === 'running').length);

/** Controls reached by Tab that show nothing when focused. */
export async function keyboard(page, steps = 14) {
  const unseen = [];
  let reached = 0;
  for (let i = 0; i < steps; i += 1) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el.closest('nextjs-portal')
        || el.tagName === 'NEXTJS-PORTAL') return null;
      const marks = (n) => {
        const s = getComputedStyle(n);
        return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0)
          || s.boxShadow !== 'none';
      };
      return { seen: marks(el) || (el.parentElement && marks(el.parentElement)),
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
