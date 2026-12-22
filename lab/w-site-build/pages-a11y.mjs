// Keyboard order and text contrast of the contact form, in the page.

/** The names reached by Tab, from the first field to the button. */
export async function focusOrder(page) {
  await page.focus('#f-name');
  const seen = [];
  for (let i = 0; i < 12; i += 1) {
    const at = await page.evaluate(() => {
      const e = document.activeElement;
      return { key: e.name || e.tagName,
        ring: getComputedStyle(e).outlineStyle !== 'none' };
    });
    seen.push(at.ring ? at.key : `${at.key}(no focus ring)`);
    if (at.key === 'BUTTON') break;
    await page.keyboard.press('Tab');
  }
  return seen;
}

/** Text under 4.5:1 against the nearest solid ground (the form's panel
 * gradient counts as its lightest stop, #232b36). */
export const contrast = (page) => page.evaluate(() => {
  const rgb = (c) => c.match(/[\d.]+/g).map(Number);
  const lum = (c) => rgb(c).slice(0, 3).map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ground = (e) => {
    for (let n = e; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (n.matches('.ct-form')) return 'rgb(35,43,54)';
      if ((rgb(s.backgroundColor)[3] ?? 1) > 0.9) return s.backgroundColor;
    }
    return 'rgb(16,21,28)';
  };
  return [...document.querySelectorAll('main :is(h1,h2,p,label,span,'
    + 'button,input,select,textarea)')].filter((e) => e.offsetParent)
    .map((e) => {
      const [a, b] = [lum(getComputedStyle(e).color), lum(ground(e))]
        .sort((x, y) => y - x);
      return { e, r: (a + 0.05) / (b + 0.05) };
    }).filter((x) => x.r < 4.5)
    .map((x) => `${x.e.tagName} ${x.r.toFixed(2)}`);
});
