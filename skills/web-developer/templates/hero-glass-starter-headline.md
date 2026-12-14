# Hero starter: Headline and copy

Verified: 2026-12-14

The headline, its words and the page options.
Part of the [hero starter](hero-glass-starter.md). Write each
file to the path shown, byte for byte.

`src/Headline.jsx`

```jsx
import { useEffect, useRef } from 'react';
import { COPY } from './copy.js';
import { lang, freeze, reduced, coarse } from './params.js';
import { pointer } from './clock.js';
import { scroll } from './scroll.js';
import { magnet } from './magnet.js';

const AR = lang === 'ar';
const PAD = 0.022;          // side margin as a share of the width

// Each line is a mask (clips the rise) holding words; each word holds
// letters (Latin) or is one unit (Arabic: letters must stay joined).
function Line({ words, index }) {
  const d = 0.45 + index * 0.14 - (freeze ?? 0);
  return (
    <span className="line">
      <span className="line-in" style={{
        animationDelay: `${d}s`,
        animationPlayState: freeze !== null ? 'paused' : 'running' }}>
        {words.map((w, wi) => (
          <span className="word" data-hot key={wi}>
            {AR ? <span className="u">{w}</span>
              : [...w].map((ch, i) => <span className="u" key={i}>{ch}</span>)}
          </span>
        ))}
      </span>
    </span>
  );
}

const REST = AR ? "'wght' 430" : "'wght' 400, 'wdth' 100";

function fit(root, lines) {
  root.querySelectorAll('.u').forEach((u) => {
    u.style.fontVariationSettings = REST;
  });
  const target = innerWidth * (1 - PAD * 2);
  const sizes = lines.map((line) => {
    line.style.fontSize = '100px';
    return (target / line.firstChild.getBoundingClientRect().width) * 100;
  });
  // Arabic lines share one size (words differ little in length);
  // Latin lines each fill the width.
  const shared = Math.min(...sizes);
  lines.forEach((line, i) => {
    line.style.fontSize = `${AR ? shared : sizes[i]}px`;
  });
  // Never let the block outgrow the screen: scale it back if it would.
  const nav = document.querySelector('.nav').getBoundingClientRect();
  const sub = document.querySelector('.sub').getBoundingClientRect();
  const bottom = root.getBoundingClientRect().bottom;
  const room = Math.min(innerHeight * 0.74, bottom - nav.bottom - 14,
    sub.top - 10 - nav.bottom - 14);
  const h = root.getBoundingClientRect().height;
  if (h > room) {
    lines.forEach((line) => {
      line.style.fontSize = `${parseFloat(line.style.fontSize) * room / h}px`;
    });
  }
  // The heading itself carries the largest size, for readers and tools.
  root.style.fontSize = `${Math.max(...lines.map(
    (l) => parseFloat(l.style.fontSize)))}px`;
  root.classList.add('fitted');
}

export default function Headline() {
  const root = useRef();
  const c = COPY[lang];
  const tall = typeof innerWidth !== 'undefined'
    && innerWidth / innerHeight < 0.8;
  const lines = tall ? c.linesTall : c.linesWide;

  useEffect(() => {
    const el = root.current;
    const lineEls = [...el.querySelectorAll('.line')];
    const letters = [];
    const measure = () => {
      fit(el, lineEls);
      letters.length = 0;
      el.querySelectorAll('.u').forEach((u) => {
        const r = u.getBoundingClientRect();
        letters.push({ el: u, cx: r.left + r.width / 2,
          cy: r.top + r.height / 2, w: AR ? 430 : 400, d: 100 });
      });
    };
    const stops = [];
    el.querySelectorAll('.word').forEach((w) => stops.push(
      magnet(w, { radius: innerWidth * 0.3, pull: 0.07, max: 16 })));
    let id = 0;
    const loop = () => {
      const reach = innerWidth * 0.17;
      for (const L of letters) {
        const dx = (L.cx - pointer.px) / reach;
        const dy = (L.cy - pointer.py) / reach;
        const f = pointer.active || freeze !== null || coarse
          ? Math.exp(-(dx * dx + dy * dy)) : 0;
        // Near the cursor letters thicken and tighten: the width cancels.
        const tw = (AR ? 430 : 400) + f * (AR ? 400 : 400);
        const td = 100 - f * 16;
        if (Math.abs(tw - L.w) > 0.6 || Math.abs(td - L.d) > 0.2) {
          L.w += (tw - L.w) * 0.16;
          L.d += (td - L.d) * 0.16;
          L.el.style.fontVariationSettings = AR ? `'wght' ${L.w.toFixed(0)}`
            : `'wght' ${L.w.toFixed(0)}, 'wdth' ${L.d.toFixed(1)}`;
        }
      }
      const s = Math.min(1, scroll.value / 0.28);
      el.style.opacity = String(1 - s);
      el.style.transform = `translate3d(0,${(-s * 9).toFixed(2)}vh,0)`;
      id = requestAnimationFrame(loop);
    };
    const face = AR ? '700 100px "Noto Kufi Arabic Variable"'
      : '600 100px "Bricolage Grotesque Variable"';
    document.fonts.load(face, AR ? 'ن' : 'Bg').then(() => {
      measure();
      if (reduced) id = requestAnimationFrame(() => { loop(); });
      else id = requestAnimationFrame(loop);
    });
    addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('resize', measure);
      stops.forEach((s) => s());
    };
  }, []);

  return (
    <h1 ref={root} className="headline" aria-label={c.headline}>
      {lines.map((words, i) => <Line key={i} words={words} index={i} />)}
    </h1>
  );
}
```

`src/copy.js`

```js
// All visible words. Nothing else is ever shown on the page.
export const COPY = {
  en: {
    brand: 'NAKHLA',
    links: ['Work', 'Studio', 'Journal'],
    cta: 'Start a project',
    headline: 'Brands with gravity.',
    linesWide: [['Brands', 'with'], ['gravity.']],
    linesTall: [['Brands'], ['with'], ['gravity.']],
    sub: 'Identity, campaigns and film from Dubai, written in Arabic '
      + 'and English.',
  },
  ar: {
    brand: 'نخلة',
    links: ['الأعمال', 'الاستوديو', 'المجلة'],
    cta: 'ابدأ مشروعًا',
    headline: 'علامات لها جاذبية.',
    linesWide: [['علامات', 'لها'], ['جاذبية.']],
    linesTall: [['علامات'], ['لها'], ['جاذبية.']],
    sub: 'هوية وحملات وأفلام من دبي، '
      + 'تُكتب بالعربية والإنجليزية.',
  },
};
```

`src/params.js`

```js
// Page options from the address: language, frozen time, fixed cursor.
const q = new URLSearchParams(location.search);

export const lang = q.get('lang') === 'ar' ? 'ar' : 'en';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  || q.has('still');
export const freeze = q.has('t') ? parseFloat(q.get('t')) : null;
export const fixedMouse = q.has('mouse')
  ? q.get('mouse').split(',').map(Number) : null;
export const coarse = matchMedia('(pointer: coarse)').matches;
export const INTRO_END = 1.8;
export const fixedScroll = q.has('scroll') ? parseFloat(q.get('scroll')) : null;
```
