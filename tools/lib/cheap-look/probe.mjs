// The facts of a rendered page, read once inside the browser
// (clean-pool/websites/cheap-look.md). Pure reading: the checks judge.

/** Installed before the page's own scripts: what only they can show. */
export function initProbe() {
  const seen = window.__cheap = { wheel: 0, shift: 0 };
  const add = window.addEventListener.bind(window);
  for (const t of [window, document, Element.prototype]) {
    const own = t === Element.prototype ? t.addEventListener
      : t.addEventListener.bind(t);
    const wrap = function (type, fn, opts) {
      if (/wheel|touchmove/.test(type) && opts?.passive === false) {
        seen.wheel += 1;
      }
      return own.call(this ?? t, type, fn, opts);
    };
    t.addEventListener = t === Element.prototype ? wrap : wrap.bind(t);
  }
  add('error', () => {}, { passive: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => {
    if (!e.hadRecentInput) seen.shift += e.value;
  })).observe({ type: 'layout-shift', buffered: true });
}

/** Runs in the page. Returns plain data only. */
export function readPage() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const css = (e) => getComputedStyle(e);
  const rect = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left, y: r.top + window.scrollY, w: r.width,
      h: r.height };
  };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}${
    typeof e.className === 'string' && e.className.trim()
      ? `.${e.className.trim().split(/\s+/)[0]}` : ''}`;
  const all = [...document.body.querySelectorAll('*')];
  const shown = all.filter((e) => {
    const s = css(e);
    const r = e.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden'
      && r.width > 0 && r.height > 0 && Number(s.opacity) > 0.02;
  });
  const bgOf = (e) => {
    for (let n = e; n; n = n.parentElement) {
      const c = css(n).backgroundColor;
      if (!/rgba\(.*, 0\)$|transparent/.test(c)) return c;
    }
    return 'rgb(255, 255, 255)';
  };
  const linesOf = (e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    const rows = [];
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      const re = /\S+/g;
      for (let m = re.exec(t.data); m; m = re.exec(t.data)) {
        r.setStart(t, m.index);
        r.setEnd(t, m.index + m[0].length);
        const top = Math.round(r.getBoundingClientRect().top);
        const row = rows.find((x) => Math.abs(x.top - top) < 6);
        if (row) row.words.push(m[0]);
        else rows.push({ top, words: [m[0]] });
      }
    }
    return rows.map((x) => x.words.length);
  };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3)
    .map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim();
  const texts = shown.filter((e) => own(e) && !/SCRIPT|STYLE/.test(e.tagName))
    .map((e) => {
      const s = css(e);
      const head = e.closest('h1,h2,h3');
      return { el: name(e), tag: e.tagName, head: head?.tagName ?? null,
        text: own(e), full: e.textContent.replace(/\s+/g, ' ').trim(),
        size: parseFloat(s.fontSize), weight: Number(s.fontWeight),
        italic: s.fontStyle === 'italic', family: s.fontFamily,
        synthesis: s.fontSynthesisWeight !== 'none',
        slant: s.fontSynthesisStyle !== 'none',
        color: s.color, bg: bgOf(e), align: s.textAlign,
        transform: s.textTransform, spacing: parseFloat(s.letterSpacing) || 0,
        lineHeight: parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2,
        shadow: s.textShadow, stroke: s.webkitTextStrokeWidth,
        clip: s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text',
        fill: s.webkitTextFillColor, rect: rect(e) };
    });
  const headings = [...document.querySelectorAll('h1,h2')]
    .filter((e) => shown.includes(e)).map((e) => ({ tag: e.tagName,
      text: e.textContent.replace(/\s+/g, ' ').trim(),
      size: parseFloat(css(e).fontSize), lines: linesOf(e),
      colours: [...new Set([e, ...e.querySelectorAll('*')].filter((x) =>
        own(x)).map((x) => css(x).color))], rect: rect(e) }));
  const main = document.querySelector('main') ?? document.body;
  const sections = [...main.children].filter((e) => shown.includes(e)
    && e.getBoundingClientRect().height > 80
    && !/HEADER|FOOTER|NAV|SCRIPT/.test(e.tagName))
    .map((e) => ({ el: name(e), rect: rect(e),
      padTop: parseFloat(css(e).paddingTop),
      padBottom: parseFloat(css(e).paddingBottom) }));
  const clear = (c) => /rgba\(.*, 0\)$|transparent/.test(c);
  const isBox = (e) => {
    const s = css(e);
    const bordered = parseFloat(s.borderTopWidth) > 0
      && parseFloat(s.borderLeftWidth) > 0 && !clear(s.borderTopColor);
    const tinted = !clear(s.backgroundColor)
      && bgOf(e.parentElement ?? e) !== s.backgroundColor;
    return (bordered || s.boxShadow !== 'none'
      || (tinted && parseFloat(s.borderRadius) > 0))
      && e.offsetWidth > 60 && e.offsetHeight > 30
      && !/BUTTON|INPUT|SELECT|TEXTAREA|A|BODY|HTML/.test(e.tagName);
  };
  const boxes = shown.filter((e) => e.offsetWidth !== undefined && isBox(e));
  const boxData = boxes.map((e) => {
    const s = css(e);
    let depth = 0;
    for (let n = e.parentElement; n; n = n.parentElement) {
      if (boxes.includes(n)) depth += 1;
    }
    return { el: name(e), rect: rect(e), radius: s.borderTopLeftRadius,
      shadow: s.boxShadow, depth, border: parseFloat(s.borderTopWidth) };
  });
  const lively = shown.filter((e) => e.matches('img,video,canvas'));
  // something lives behind a pane: a picture, film or painted ground
  const behind = (e) => {
    const r = e.getBoundingClientRect();
    for (let n = e.parentElement; n; n = n.parentElement) {
      if (css(n).backgroundImage !== 'none') return true;
    }
    return lively.some((i) => {
      const q = i.getBoundingClientRect();
      return !e.contains(i) && q.left < r.right && q.right > r.left
        && q.top < r.bottom && q.bottom > r.top;
    });
  };
  const styles = shown.map((e) => {
    const s = css(e);
    return { el: name(e), tag: e.tagName, bg: s.backgroundColor,
      image: s.backgroundImage, shadow: s.boxShadow, filter: s.filter,
      backdrop: s.backdropFilter || s.webkitBackdropFilter,
      cursor: s.cursor, border: parseFloat(s.borderTopWidth),
      borderBottom: parseFloat(s.borderBottomWidth),
      borderColor: s.borderBottomColor, snap: s.scrollSnapType,
      rect: rect(e), position: s.position, radius: s.borderTopLeftRadius,
      ctl: e.matches('button,[role=button],a'),
      choice: !!e.closest('[role=group],fieldset,[data-filter],label'),
      live: !!e.closest('[data-live]'),
      pictured: !!e.querySelector('img,video,canvas'),
      alive: /blur\(/.test(s.backdropFilter || '') && behind(e) };
  });
  const rows = [...document.body.querySelectorAll('*')].filter((e) =>
    /grid|flex/.test(css(e).display) && css(e).flexDirection !== 'column')
    .map((e) => {
      const kids = [...e.children].filter((k) => shown.includes(k)
        && k.textContent.trim().length > 8);
      const priced = kids.every((k) => /AED|د\.إ|درهم/.test(k.textContent));
      return { el: name(e), priced, kids: kids.map(rect), boxed: kids
        .filter((k) => boxes.includes(k)).length };
    }).filter((r) => r.kids.length >= 3);
  const images = [...document.images].map((i) => ({ el: name(i),
    broken: i.complete && !i.naturalWidth && !!i.getAttribute('src'),
    missing: !i.getAttribute('src'), nw: i.naturalWidth,
    nh: i.naturalHeight, fit: css(i).objectFit,
    grey: /grayscale\(([0-9.]+)/.exec(css(i).filter)?.[1] ?? 0,
    round: /50%|999/.test(css(i).borderTopLeftRadius), rect: rect(i),
    shown: shown.includes(i) }));
  const svgs = [...document.querySelectorAll('svg')].filter((e) =>
    shown.includes(e)).map((e) => ({ el: name(e), rect: rect(e),
    lettering: e.hasAttribute('data-lettering'),
    chart: !!e.closest('[data-chart]'),
    logo: !!e.closest('[class*=logo i],[id*=logo i],[aria-label*=logo i]'),
    stroke: [...e.querySelectorAll(
      '[stroke]:not([stroke=none]),[stroke-width]')]
      .concat(e.matches('[stroke-width]') ? [e] : [])
      .map((x) => parseFloat(css(x).strokeWidth)).filter((n) => n > 0),
    parentBg: e.parentElement ? css(e.parentElement).backgroundColor : '',
    parentImage: e.parentElement ? css(e.parentElement).backgroundImage : '',
    parentRect: e.parentElement ? rect(e.parentElement) : null }));
  const animations = document.getAnimations().map((a) => {
    const t = a.effect?.target;
    const kf = a.effect?.getKeyframes?.() ?? [];
    const timing = a.effect?.getTiming?.() ?? {};
    return { el: t ? name(t) : '', name: a.animationName ?? '',
      loop: timing.iterations === Infinity, duration: timing.duration,
      delay: timing.delay, frames: kf.map((k) => ({
        t: k.transform ?? '', o: k.opacity ?? '',
        w: k.width ?? '', s: k.scale ?? '', r: k.rotate ?? '',
        tr: k.translate ?? '' })) };
  });
  const fields = shown.filter((e) => e.matches('input,select,textarea')
    && !/hidden|submit|button|checkbox|radio/.test(e.type)).map((e) => ({
    el: name(e), appearance: css(e).appearance, font: css(e).fontFamily,
    bodyFont: css(document.body).fontFamily,
    border: css(e).borderTopStyle, radius: css(e).borderTopLeftRadius }));
  const faces = [...document.fonts].map((f) => ({ family: f.family
    .replace(/["']/g, ''), weight: f.weight, style: f.style,
  status: f.status }));
  return { vw, vh, lang: document.documentElement.lang,
    dir: document.documentElement.dir || css(document.body).direction,
    bodyBg: bgOf(document.body), scrollW: document.documentElement
      .scrollWidth, locked: [css(document.body).overflow,
      css(document.documentElement).overflow].includes('hidden'),
    height: document.documentElement.scrollHeight, texts, headings,
    sections, boxes: boxData, styles, rows, images, svgs, animations,
    fields, faces, wheel: window.__cheap?.wheel ?? 0,
    shift: window.__cheap?.shift ?? 0, text: document.body.innerText,
    html: document.documentElement.outerHTML.slice(0, 200000) };
}

/** A second look a moment later: what moved or counted by itself. */
export function readLater() {
  return [...document.body.querySelectorAll('*')].slice(0, 2000).map((e) => {
    const r = e.getBoundingClientRect();
    const t = [...e.childNodes].filter((n) => n.nodeType === 3)
      .map((n) => n.data).join('').trim();
    return { t, x: Math.round(r.left), w: Math.round(r.width) };
  });
}
