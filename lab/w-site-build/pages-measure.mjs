// What the eye misses: sideways scroll, a screen over words, a broken
// image, and an empty band taller than 40% of the screen.
function inPage() {
  const out = [];
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) out.push(`${wide}px sideways scroll`);
  const drawn = (e) => {
    if (e.matches('.btn')) return [e.getBoundingClientRect()];
    const range = document.createRange();
    range.selectNodeContents(e);
    return [...range.getClientRects()];
  };
  const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1
    && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  // only what shows: a section clips a screen that runs past its end
  const art = [...document.querySelectorAll('main figure')].map((e) => {
    const r = e.getBoundingClientRect();
    const box = e.closest('section').getBoundingClientRect();
    return { left: r.left, right: r.right, top: Math.max(r.top, box.top),
      bottom: Math.min(r.bottom, box.bottom) };
  });
  for (const w of document.querySelectorAll('main :is(h1,h2,p,li,.btn)')) {
    if (drawn(w).some((l) => l.right > innerWidth + 1 || l.left < -1)) {
      out.push(`cut at the edge: "${w.textContent.trim().slice(0, 30)}"`);
    }
    if (drawn(w).some((l) => art.some((a) => over(l, a)))) {
      out.push(`screen over "${w.textContent.trim().slice(0, 30)}"`);
    }
  }
  for (const i of document.images) {
    if (i.complete && !i.naturalWidth) out.push(`broken image ${
      (i.currentSrc || i.src).split('/').pop()}`);
  }
  const boxes = [...document.querySelectorAll('h1,h2,h3,p,li,img,a,button,label,input,select,textarea')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0)
    .map((r) => [r.top + scrollY, r.bottom + scrollY])
    .sort((a, b) => a[0] - b[0]);
  let end = 0;
  let gap = 0;
  for (const [top, bottom] of boxes) {
    gap = Math.max(gap, top - end);
    end = Math.max(end, bottom);
  }
  if (gap / innerHeight > 0.4) out.push(`empty band ${
    Math.round((gap / innerHeight) * 100)}%`);
  return out;
}

export const measure = (page) => page.evaluate(inPage);
