# Hero starter: Style

Verified: 2026-12-14

Colours, type and the intro motion.
Part of the [hero starter](hero-glass-starter.md). Write each
file to the path shown, byte for byte.

`src/hero.css`

```css
:root {
  --ground: #0c0908;
  --ink: #f1e9dc;
  --hair: rgb(241 233 220 / .16);
  --f-latin: 'Bricolage Grotesque Variable', sans-serif;
  --f-arabic: 'Noto Kufi Arabic Variable', sans-serif;
  --pad: clamp(1rem, 3vw, 2.4rem);
}
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--ground); }
body {
  margin: 0; min-block-size: 400vh; color: var(--ink);
  background: var(--ground);
  font-family: var(--f-latin); font-optical-sizing: auto;
}
:root[lang='ar'] body { font-family: var(--f-arabic); }
.has-cursor, .has-cursor * { cursor: none !important; }

.stage { position: fixed; inset: 0; z-index: 0; }
.stage canvas { display: block; }

/* Headline: fills the width, blends against the live scene. */
.headline {
  position: fixed; inset-inline: 0; inset-block-end: 12vh; z-index: 2;
  margin: 0; padding-inline: calc(var(--pad) * .3);
  mix-blend-mode: difference; color: #fff6e8;
  font-weight: 600; line-height: .8; letter-spacing: -.02em;
  text-align: start; pointer-events: none;
  will-change: transform, opacity;
}
:root[lang='ar'] .headline { letter-spacing: 0; line-height: 1.12;
  font-weight: 700; }
.headline:not(.fitted) { visibility: hidden; }
.line { display: block; overflow: hidden; white-space: nowrap;
  padding-block: .04em .2em; margin-block: -.04em -.16em; }
.line-in { display: block; width: max-content;
  transform: translate3d(0, 135%, 0); }
.word, .u { display: inline-block; }
.word:not(:last-child) { margin-inline-end: .24em; }
.word { pointer-events: auto; will-change: transform; }
:root[lang='ar'] .word { white-space: pre; }

.sub {
  position: fixed; z-index: 2; inset-inline-start: var(--pad);
  inset-block-end: 2.6vh; margin: 0; max-inline-size: 34ch;
  font-size: clamp(.95rem, .85rem + .3vw, 1.15rem); line-height: 1.45;
  color: rgb(241 233 220 / .78);
}
:root[lang='ar'] .sub { line-height: 1.75; }

/* Navigation: one hairline, translucent, no boxes. */
.nav {
  position: fixed; inset-inline: 0; inset-block-start: 0; z-index: 5;
  display: flex; align-items: center; justify-content: space-between;
  gap: 1.6rem; padding: 0 var(--pad); block-size: 4rem;
  border-block-end: 1px solid var(--hair);
  background: rgb(12 9 8 / .38);
  -webkit-backdrop-filter: blur(14px) saturate(1.2);
  backdrop-filter: blur(14px) saturate(1.2);
}
.mark { font: 700 1.15rem/1 var(--f-latin); letter-spacing: .18em;
  color: var(--ink); text-decoration: none; }
:root[lang='ar'] .mark { font-family: var(--f-arabic); letter-spacing: 0;
  font-size: 1.4rem; }
.links { display: flex; gap: clamp(1rem, 3vw, 2.6rem); margin-inline: auto; }
.link { position: relative; display: inline-flex; align-items: center;
  gap: .7rem; padding: .5rem .25rem; color: var(--ink);
  text-decoration: none; font-size: .98rem; will-change: transform; }
.link .label { position: relative; }
.link .label::after {
  content: ''; position: absolute; inset-inline: 0; inset-block-end: -.3rem;
  block-size: 1px; background: currentColor; transform: scaleX(0);
  transform-origin: left center; transition: transform .45s
    cubic-bezier(.2, .8, .1, 1);
}
:root[dir='rtl'] .link .label::after { transform-origin: right center; }
.link:hover .label::after, .link:focus-visible .label::after {
  transform: scaleX(1);
}
.link:focus-visible { outline: 1px solid var(--ink); outline-offset: 6px; }
.cta { padding-inline: .1rem; }
.cta .label::after { transform: scaleX(1); opacity: .45; }
.cta:hover .label::after { opacity: 1; }
.arrow { inline-size: 1.4rem; block-size: .7rem; fill: none;
  stroke: currentColor; stroke-width: 1.2;
  transition: transform .45s cubic-bezier(.2, .8, .1, 1); }
:root[dir='rtl'] .arrow { transform: scaleX(-1); }
.cta:hover .arrow { transform: translate3d(.35rem, 0, 0); }
:root[dir='rtl'] .cta:hover .arrow { transform: scaleX(-1)
  translate3d(.35rem, 0, 0); }

/* Cursor follower: dot plus lagging ring, inverted against the scene. */
.cur-dot, .cur-ring {
  position: fixed; inset: 0 auto auto 0; z-index: 9; pointer-events: none;
  mix-blend-mode: difference; will-change: transform;
}
.cur-dot { inline-size: 6px; block-size: 6px; margin: -3px 0 0 -3px;
  border-radius: 50%; background: #fff; }
.cur-ring { inline-size: 38px; block-size: 38px; margin: -19px 0 0 -19px;
  border-radius: 50%; border: 1px solid #fff; }

/* Intro: the page opens from black; light blooms in over 1.2 s. */
.veil { position: fixed; inset: 0; z-index: 1; background: var(--ground);
  pointer-events: none; animation: veil 1.3s ease-out both; }
@keyframes veil { 0%, 8% { opacity: 1; } 100% { opacity: 0; } }

@keyframes lift { to { transform: translate3d(0, 0, 0); } }
@keyframes show { from { opacity: 0; transform: translate3d(0, .6rem, 0); }
  to { opacity: 1; transform: none; } }
.line-in { animation: lift 1.05s cubic-bezier(.16, .84, .1, 1) both; }
.appear { opacity: 0; animation: show .7s cubic-bezier(.2, .8, .1, 1) both; }
@media (max-width: 760px) {
  .nav { gap: .8rem; block-size: 3.5rem; }
  .links { display: none; }
  .mark { font-size: 1rem; }
  .headline { inset-block-end: 14vh; }
  .sub { inset-inline-end: var(--pad); inset-block-end: 3.4vh; }
}
@media (prefers-reduced-motion: reduce) {
  .line-in { animation: none; transform: none; }
  .appear { animation: none; opacity: 1; }
  .veil { display: none; }
}
```
