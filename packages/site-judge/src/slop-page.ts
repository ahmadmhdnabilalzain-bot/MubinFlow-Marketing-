// The in-page half of the slop checks. A string, so no build step can
// rewrite it. It returns [{ id, saw }] for every tell it finds.
export const SLOP_SCRIPT = String.raw`(() => {
  const out = [];
  const add = (id, saw) => out.push({ id, saw });
  const cs = (e) => getComputedStyle(e);
  const box = (e) => e.getBoundingClientRect();
  const all = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = box(e); return r.width > 0 && r.height > 0;
  });
  const rgbs = (s) => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map((m) =>
    m[1].split(/[ ,\/]+/).filter(Boolean).map(Number));
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2, d = mx - mn;
    if (d === 0) return { h: 0, s: 0, l };
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g
      ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s, l };
  };
  const bluePurple = (s) => rgbs(s).map(hsl).filter((c) =>
    c.h >= 215 && c.h <= 300 && c.s > 0.35 && c.l > 0.12 && c.l < 0.88);
  const fam = (e) => cs(e).fontFamily.split(',')[0].trim()
    .replace(/["']/g, '').toLowerCase();
  const name = (e) => e.tagName.toLowerCase()
    + (e.className && typeof e.className === 'string'
      ? '.' + e.className.trim().split(/\s+/)[0] : '');

  const DEFAULT = ['inter', 'roboto', 'open sans', 'lato', 'montserrat',
    'arial', 'helvetica', 'helvetica neue', 'system-ui', '-apple-system',
    'blinkmacsystemfont', 'segoe ui', 'sans-serif', 'times new roman',
    'serif', 'ui-sans-serif'];
  const h1 = all.find((e) => e.tagName === 'H1');
  const bodyF = fam(document.body), headF = fam(h1 || document.body);
  if (DEFAULT.includes(bodyF) && DEFAULT.includes(headF))
    add('default-font', 'body set in ' + bodyF + ', headings in ' + headF);

  const grads = all.filter((e) => /gradient/.test(cs(e).backgroundImage));
  const bp = grads.filter((e) => {
    const c = bluePurple(cs(e).backgroundImage);
    return c.length >= 2 && c.some((x) => x.h >= 250);
  });
  if (bp.length) add('purple-blue-gradient', bp.length
    + ' gradient fill(s) from blue to purple, first on ' + name(bp[0]));
  const gt = grads.filter((e) => /text/.test(cs(e).backgroundClip
    + cs(e).webkitBackgroundClip));
  if (gt.length) add('gradient-text', 'gradient clipped to text on '
    + name(gt[0]) + ': "' + (gt[0].textContent || '').trim().slice(0, 40)
    + '"');

  if (h1) hero(h1);
  function hero(h) {
    let box0 = h.parentElement;
    for (let e = h, i = 0; e.parentElement && i < 5; i++, e = e.parentElement)
      if (box(e).height >= innerHeight * 0.5) { box0 = e; break; }
    const texts = [...box0.querySelectorAll('h1,h2,p')].filter((e) =>
      (e.textContent || '').trim());
    const centred = texts.length > 1 && texts.every((e) =>
      cs(e).textAlign === 'center');
    const hb = box(h);
    const beside = [...box0.querySelectorAll('img,video,canvas,svg,picture')]
      .some((m) => { const r = box(m);
        return r.width > 120 && r.height > 120
          && (r.left >= hb.right - 4 || r.right <= hb.left + 4); });
    if (centred && !beside) add('centred-hero', 'the first screen is '
      + texts.length + ' centred text blocks and nothing beside them');
  }

  const small = (e) => { const r = box(e); return r.width <= 72
    && r.height <= 72; };
  const hasIcon = (c) => [...c.querySelectorAll('svg,img,i,span')]
    .some((x) => small(x) && (x.matches('svg,img,i')
      || /icon/.test(String(x.className))
      || /^\p{Extended_Pictographic}$/u.test((x.textContent || '').trim())));
  for (const e of all) {
    const k = [...e.children].filter((c) => box(c).width > 0);
    if (k.length < 3 || k.length % 3 || k.length > 9) continue;
    const w = k.map((c) => box(c).width);
    if (Math.max(...w) - Math.min(...w) > Math.max(...w) * 0.1) continue;
    if (k.every((c) => hasIcon(c) && c.querySelector('h2,h3,h4,h5,h6')
      && c.querySelector('p'))) {
      add('icon-card-grid', k.length + ' equal cards in ' + name(e)
        + ', each an icon, a heading and a line of text'); break;
    }
  }

  const glass = all.filter((e) => {
    const s = cs(e), f = s.backdropFilter || s.webkitBackdropFilter || '';
    const a = rgbs(s.backgroundColor)[0];
    const r = box(e);
    return /blur/.test(f) && a && (a[3] === undefined ? 1 : a[3]) < 0.9
      && !e.closest('header,nav') && r.width > 160 && r.height > 80;
  });
  if (glass.length) add('glass-panel', glass.length
    + ' translucent blurred panel(s), first ' + name(glass[0]));

  const pic = /^(\p{Extended_Pictographic}|[✓✔✅])/u;
  const em = [...document.querySelectorAll('li,h2,h3,h4')].filter((e) =>
    pic.test((e.textContent || '').trim()));
  if (em.length >= 3) add('emoji-bullet', em.length
    + ' list items or headings open with an emoji or tick: "'
    + (em[0].textContent || '').trim().slice(0, 30) + '"');

  const stripe = all.filter((e) => {
    const s = cs(e), r = box(e);
    const w = (p) => parseFloat(s['border' + p + 'Width']) || 0;
    const side = Math.max(w('Left'), w('Right'));
    const c = rgbs(s.borderLeftColor + s.borderRightColor)[0];
    return side >= 3 && w('Top') === 0 && w('Bottom') === 0
      && e.tagName !== 'BLOCKQUOTE' && r.width > 120 && r.height > 40
      && parseFloat(s.borderRadius) > 0 && c && hsl(c).s > 0.3;
  });
  if (stripe.length >= 2) add('side-stripe', stripe.length
    + ' rounded cards with a coloured stripe on one edge');

  if (h1) {
    const hb = box(h1);
    const pill = all.find((e) => {
      const r = box(e), t = (e.textContent || '').trim();
      return e !== h1 && !e.contains(h1) && !h1.contains(e)
        && t.length > 0 && t.length < 40 && t.split(/\s+/).length <= 5
        && r.bottom <= hb.top + 2 && hb.top - r.bottom < 80
        && r.height < 48 && e.children.length < 3
        && parseFloat(cs(e).borderRadius) >= r.height / 2 - 1
        && (cs(e).backgroundColor !== 'rgba(0, 0, 0, 0)'
          || parseFloat(cs(e).borderTopWidth) > 0);
    });
    if (pill) add('eyebrow-pill', 'a rounded badge "'
      + (pill.textContent || '').trim() + '" above the headline');
  }

  const glow = all.filter((e) => {
    const sh = cs(e).boxShadow;
    return sh !== 'none' && sh.split(/\),/).some((p) => {
      const nums = (p.replace(/rgba?\([^)]*\)?/, '').match(/-?[\d.]+px/g)
        || []).map(parseFloat);
      const c = bluePurple(p)[0];
      return c && (nums[2] || 0) >= 30;
    });
  });
  if (glow.length >= 2) add('purple-glow', glow.length
    + ' elements carry a wide blue or purple glow');
  return out;
})()`;
