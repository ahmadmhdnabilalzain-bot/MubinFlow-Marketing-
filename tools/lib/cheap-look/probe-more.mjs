// The facts for the "broken or unfinished" lines (C124 to C130), read
// inside the browser. Kept apart from probe.mjs; runs alone.

/** Runs in the page. Returns plain data only. */
export function readMore() {
  const css = (e) => getComputedStyle(e);
  // a layer hidden by itself or by a parent is not on the page
  const seen = (e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && e.checkVisibility({
      opacityProperty: true, visibilityProperty: true });
  };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}`;
  const all = [...document.body.querySelectorAll('*')].filter(seen);
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3
    && n.data.trim());
  const texts = all.filter((e) => own(e) && !/SCRIPT|STYLE/.test(e.tagName));

  const pics = all.filter((e) => e.tagName === 'IMG'
    && e.getBoundingClientRect().width > 100 && e.getAttribute('src'))
    .map((e) => e.getAttribute('src'));
  const dead = all.filter((e) => e.tagName === 'A'
    && /^(#?|javascript:.*)$/.test(e.getAttribute('href') ?? ''))
    .map((e) => e.textContent.trim().slice(0, 30) || name(e));

  const look = (e) => {
    const s = css(e);
    return [s.outlineStyle, s.outlineWidth, s.boxShadow, s.backgroundColor,
      s.borderTopColor, s.color, s.textDecorationLine].join('|');
  };
  const silent = all.filter((e) => e.matches(
    'a[href],button,input,select,textarea') && !/[1-9]/.test(css(e)
    .transitionDuration)).slice(0, 40).filter((e) => {
    document.activeElement?.blur();
    const before = look(e);
    e.focus({ focusVisible: true, preventScroll: true });
    const same = document.activeElement === e && look(e) === before;
    e.blur();
    return same;
  }).map(name);

  const box = (e) => e.getBoundingClientRect();
  const over = (a, b) => Math.max(0, Math.min(a.right, b.right)
    - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom)
    - Math.max(a.top, b.top));
  const overlaps = [];
  const solid = texts.filter((e) => css(e).display !== 'inline').slice(0, 300);
  solid.forEach((a, i) => solid.slice(i + 1).forEach((b) => {
    if (a.contains(b) || b.contains(a)) return;
    const [x, y] = [box(a), box(b)];
    const least = Math.min(x.width * x.height, y.width * y.height);
    if (over(x, y) > least * 0.25) overlaps.push(`${name(a)}/${name(b)}`);
  }));
  const cut = texts.filter((e) => (/hidden|clip/.test(css(e).overflow)
    && (e.scrollWidth > e.clientWidth + 2
      || e.scrollHeight > e.clientHeight + 4))
    || box(e).right > window.innerWidth + 2).map(name);

  const tiles = all.filter((e) => /grid|flex/.test(css(e).display))
    .filter((e) => {
      const kids = [...e.children].filter(seen);
      return kids.length >= 3 && kids.every((k) => {
        const flat = !/rgba\(.*, 0\)$|transparent/.test(css(k)
          .backgroundColor) && !k.querySelector('img,svg,video,canvas')
          && !k.matches('a,button,input');
        const words = k.textContent.trim().split(/\s+/);
        return flat && words.length === 1 && words[0] !== ''
          && box(k).height >= 80;
      });
    }).map(name);

  const split = [];
  for (const e of texts) {
    for (const t of [...e.childNodes].filter((n) => n.nodeType === 3)) {
      const re = /[^\s\-–—/]+/g;
      for (let m = re.exec(t.data); m; m = re.exec(t.data)) {
        const r = document.createRange();
        r.setStart(t, m.index);
        r.setEnd(t, m.index + m[0].length);
        const tops = new Set([...r.getClientRects()].filter((q) => q.width)
          .map((q) => Math.round(q.top / 6)));
        if (tops.size > 1 && !/[.@:]/.test(m[0])) split.push(m[0]);
      }
    }
  }
  return { pics, dead, silent, overlaps, cut, tiles, split };
}
