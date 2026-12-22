// Runs in the page: how far it scrolls sideways, and which elements cross
// the screen's edges.
module.exports = (limit) => {
  const W = document.documentElement.clientWidth;
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    const b = e.getBoundingClientRect();
    if (b.width && (b.right > W + 1 || b.left < -1)) {
      out.push(`${e.tagName}.${e.className.baseVal ?? e.className} `
        + `${Math.round(b.left)}..${Math.round(b.right)} `
        + (e.textContent || '').trim().slice(0, 50));
    }
  }
  return [document.documentElement.scrollWidth - W, out.slice(0, limit)];
};
