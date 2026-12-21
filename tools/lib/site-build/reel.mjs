// The signature opening scene (W-SITE-BUILD): the real product screens
// stand in layered depth and, as the visitor scrolls, each comes forward
// in turn and settles flat for reading. CSS 3D only: the screens stay
// real pictures (sharp, unaltered), there is no script and nothing to
// compile. No scroll timelines, or less motion asked: the layered still.
import { esc, tagOf } from './html.mjs';

export const REEL_MIN = 3;
export const REEL_MAX = 4;

/** The screens of the scene: the concept's named ones first, in its
 * order, then the rest; null when too few for a scene. */
export function reelScreens(concept, screens) {
  const named = (concept?.screenIds ?? []).filter((id) => screens[id]);
  const rest = Object.keys(screens).filter((id) => !named.includes(id));
  const ids = [...named, ...rest].slice(0, REEL_MAX);
  return ids.length >= REEL_MIN ? ids : null;
}

const BACK = 'translate3d(calc(var(--i)*5.5%),calc(var(--i)*-11%),'
  + 'calc(var(--i)*-220px)) rotateY(-16deg)';
const AWAY = 'translate3d(-72%,6%,-380px) rotateY(34deg)';
const FRONT = 'translate3d(0,0,60px) rotateY(0deg)';

/** When card k of n is flat in front, as shares of the scroll. */
const slot = (k, n) => {
  const span = 100 / n;
  return [Math.round(k * span + span * 0.3), Math.round(k * span
    + span * 0.75)];
};

/** The keyframes of card k: waiting in depth, forward, then aside (the
 * last card stays in front). */
function frames(k, n) {
  const [from, to] = slot(k, n);
  const start = k === 0 ? `0%{transform:${FRONT}}`
    : `0%,${slot(k - 1, n)[1]}%{transform:${BACK};opacity:.55}`;
  const end = k === n - 1 ? `${from}%,100%{transform:${FRONT};opacity:1}`
    : `${from}%,${to}%{transform:${FRONT};opacity:1}\n`
      + `${Math.min(100, to + Math.round(60 / n))}%,100%{transform:${AWAY};`
      + 'opacity:0}';
  return `@keyframes reel-${k}{${start}\n${end}}`;
}

/** The scene's CSS for n cards. */
export function reelCss(n) {
  const cards = Array.from({ length: n }, (_, k) => k);
  return [
    '.reel .wrap{text-align:center;padding-block:2.25rem 0}',
    '.reel h1{font-size:clamp(2.4rem,5.4vw,4.6rem)}',
    '.reel .lede{font-size:1.1rem;max-width:70ch}',
    '.reel .acts{margin-block-start:1rem}',
    '.reel h1{max-width:18ch;margin-inline:auto}',
    '.reel .lede{margin-inline:auto}.reel .acts{justify-content:center}',
    '.reel-room{perspective:1800px;perspective-origin:50% 40%;'
      + 'padding:4.5rem 1.25rem 7rem;overflow:clip}',
    '.reel-rig{position:relative;width:min(100%,62rem);margin-inline:auto;'
      + 'aspect-ratio:16/10;transform-style:preserve-3d}',
    '.reel-card{position:absolute;inset:0;margin:0;'
      + `transform:${BACK};transform-style:preserve-3d}`,
    '.reel-card img{width:100%;height:100%;object-fit:cover;'
      + 'object-position:top;border-radius:16px;border:1px solid '
      + 'var(--line);box-shadow:0 40px 90px -40px var(--glow);'
      + '-webkit-box-reflect:below 6px linear-gradient(transparent 70%,'
      + 'rgb(255 255 255/.05) 82%,'
      + 'rgb(255 255 255/.16))}',
    ...cards.map((k) => `.reel-card:nth-child(${k + 1}){--i:${k};`
      + `z-index:${n - k}}`),
    '@media(prefers-reduced-motion:no-preference){'
      + '@supports (animation-timeline:view()){',
    `.reel-track{height:${n * 80 + 100}dvh;view-timeline:--reel block}`,
    '.reel-room{position:sticky;inset-block-start:0;height:100dvh;'
      + 'padding-block-start:4.5rem}',
    ...cards.map((k) => `.reel-card:nth-child(${k + 1}){animation:reel-${k} `
      + 'linear both;animation-timeline:--reel;animation-range:contain 0% '
      + 'contain 100%}'),
    ...cards.map((k) => frames(k, n)),
    '}}',
  ].join('\n');
}

const card = (screen, alt, first) => '<figure class="reel-card">'
  + `<img src="${screen.src}" width="${screen.w}" height="${screen.h}" `
  + `alt="${esc(alt)}"${first ? ' fetchpriority="high"'
    : ' loading="lazy"'}></figure>`;

/** The opening of the home page. `p`: { ids, screens, acts, list }. */
export function reelHero(lead, p) {
  const [h1, ...rest] = lead;
  const words = rest.filter((n) => n.k === 'p').map((n, i) => tagOf(n,
    i === 0 ? 'lede' : '')).join('\n');
  const cards = p.ids.map((id, i) => card(p.screens[id], h1.t, i === 0));
  return `<section class="hero reel">\n<div class="wrap">\n<div>${
    tagOf(h1)}\n${words}\n${p.list}\n${p.acts}</div>\n</div>\n`
    + `<div class="reel-track">\n<div class="reel-room">\n<div class=`
    + `"reel-rig">\n${cards.join('\n')}\n</div>\n</div>\n</div>\n</section>`;
}
