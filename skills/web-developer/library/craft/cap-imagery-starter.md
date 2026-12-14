# Imagery starter, part 1: page and style

Verified: 2026-12-14

Copy these files into a new Vite project (part 2 holds the shader and
scripts). Recipe: [cap-imagery](cap-imagery.md).
Put generated photographs in `assets/generated/` and name them in
`src/slots.json`. Replace the demo copy with the client's own words.

## `package.json`

```json
{
  "name": "imagery-starter",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build" },
  "devDependencies": { "vite": "8.4.3" }
}
```

## `vite.config.js`

```js
import { defineConfig } from 'vite';
export default defineConfig({ server: { host: '127.0.0.1' } });
```

## `index.html`

```html
<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hamra Workshop</title>
<meta name="description" content="Furniture built by hand from reclaimed
  wood and local stone, made to order in Sharjah.">
<link rel="stylesheet" href="/src/style.css">
</head>
<body>
<header class="top">
  <a class="mark" href="/">Hamra Workshop</a>
  <nav><a href="#work">Work</a><a href="#made">How it is made</a>
    <a href="#visit">Visit</a></nav>
</header>

<main>
<section class="hero">
  <figure class="slot" data-slot="hero" data-seed="3"><canvas></canvas></figure>
  <h1 data-rv>Built slowly,<br><em>to stay.</em></h1>
  <a class="go" href="#work" data-rv>See the collection</a>
  <p class="coord" data-rv>Sharjah, 25.34° N 55.42° E</p>
</section>

<section class="band" id="work">
  <figure class="slot" data-slot="wide" data-seed="5"><canvas></canvas></figure>
  <blockquote data-rv>
    Every table starts as a board that had another life first.
  </blockquote>
</section>

<section class="pair" id="made">
  <figure class="slot tall" data-slot="detail" data-seed="7" data-rv>
    <canvas></canvas></figure>
  <div class="copy">
    <h2 data-rv>Reclaimed teak, local stone, no veneer.</h2>
    <p data-rv>We collect boards from dismantled boats and old
      doors, plane them back to colour, and join them without
      screws. Tops are finished with oil, never lacquer, so a
      mark becomes part of the grain.</p>
    <p data-rv>A piece takes six to ten weeks. You see it at
      three stages before it leaves the workshop.</p>
  </div>
  <figure class="slot sq" data-slot="plate" data-seed="9" data-rv>
    <canvas></canvas></figure>
</section>

<section class="close" id="visit">
  <h2 data-rv>Come and sit at the bench.</h2>
  <p data-rv>Workshop visits by appointment, Saturday to Thursday.
    Al Qasba, Sharjah, United Arab Emirates.</p>
  <a class="go" href="mailto:studio@example.com" data-rv>Book a visit</a>
</section>
</main>
<script type="module" src="/src/main.js"></script>
</body>
</html>
```

## `src/slots.json`

```json
{
  "grade": {
    "ink": "#0e1a2b", "paper": "#f2ead8", "accent": "#ff5a36"
  },
  "slots": {
    "hero": { "file": "hero.jpg", "look": "duotone", "focus": [0.5, 0.6],
      "alt": "Pale dunes under a heavy sky at the edge of the desert" },
    "detail": { "file": "detail.jpg", "look": "riso",
      "focus": [0.5, 0.5], "alt": "Weathered stone in low side light" },
    "wide": { "file": "wide.jpg", "look": "accent", "focus": [0.5, 0.4],
      "alt": "Ridge line fading into haze at first light" },
    "plate": { "file": "plate.jpg", "look": "halftone",
      "focus": [0.5, 0.5], "alt": "Wind-cut sand ripples in raking light" }
  }
}
```

## `src/style.css`

```css
:root {
  --ink: #0e1a2b; --paper: #f2ead8; --accent: #ff5a36;
  --serif: "Iowan Old Style", "Palatino Linotype", Georgia, serif;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}
* { box-sizing: border-box; margin: 0; }
body { background: var(--paper); color: var(--ink);
  font: 400 clamp(17px, 1.3vw, 20px)/1.55 var(--serif); }
a { color: inherit; }

.top { position: absolute; inset: 0 0 auto; z-index: 5; display: flex;
  justify-content: space-between; padding: 20px clamp(16px, 3vw, 40px);
  color: var(--paper); font: 500 13px/1 var(--mono);
  letter-spacing: .08em; text-transform: uppercase; mix-blend-mode: normal; }
.top nav { display: flex; gap: 28px; }
.top a { text-decoration: none; }

.slot { position: relative; overflow: hidden; background: var(--ink); }
.slot canvas, .slot > img { position: absolute; inset: 0; width: 100%;
  height: 100%; object-fit: cover; display: block; }

.hero { position: relative; min-height: 100svh; display: grid;
  align-content: end; padding: clamp(16px, 3vw, 48px); color: var(--paper);
  isolation: isolate; }
.hero .slot { position: absolute; inset: 0; z-index: -1; }
.hero .slot::after { content: ""; position: absolute; inset: 0;
  background: linear-gradient(to top, #0e1a2bcc, #0e1a2b00 55%); }
h1 { font: italic 400 clamp(60px, 11vw, 176px)/.9 var(--serif);
  letter-spacing: -.035em; }
h1 em { color: var(--accent); }
.go { display: inline-block; justify-self: start; margin-top: 28px;
  padding: 18px 28px 16px;
  font: 500 15px/1 var(--mono); letter-spacing: .1em;
  text-transform: uppercase; text-decoration: none;
  background: var(--accent); color: var(--ink);
  transition: transform .3s cubic-bezier(.2, .7, .2, 1); }
.go:hover { transform: translateY(-3px) rotate(-.6deg); }
.coord { position: absolute; right: clamp(16px, 3vw, 48px);
  bottom: clamp(16px, 3vw, 48px); font: 500 12px/1 var(--mono);
  letter-spacing: .08em; text-transform: uppercase; }

.band { position: relative; min-height: 86svh; display: grid;
  align-items: center; isolation: isolate; }
.band .slot { position: absolute; inset: 0; z-index: -1; }
blockquote { max-width: 18ch; margin-left: clamp(16px, 9vw, 160px);
  font: italic 400 clamp(36px, 5.2vw, 84px)/1 var(--serif);
  letter-spacing: -.02em; color: var(--paper); }

.pair { display: grid; gap: clamp(16px, 3vw, 48px);
  grid-template-columns: 5fr 4fr 3fr; align-items: start;
  padding: clamp(56px, 10vw, 150px) clamp(16px, 3vw, 48px); }
.tall { aspect-ratio: 4 / 5; }
.sq { aspect-ratio: 1; margin-top: clamp(80px, 14vw, 220px); }
.copy { padding-top: clamp(24px, 6vw, 96px); }
h2 { font: 400 clamp(30px, 3.4vw, 52px)/1.05 var(--serif);
  letter-spacing: -.02em; margin-bottom: 24px; }
.copy p + p { margin-top: 1em; }

.close { background: var(--ink); color: var(--paper);
  padding: clamp(72px, 12vw, 180px) clamp(16px, 3vw, 48px); }
.close h2 { font-size: clamp(44px, 7vw, 112px); max-width: 12ch; }
.close p { max-width: 44ch; }

@media (max-width: 899px) {
  .pair { grid-template-columns: 1fr 1fr; }
  .tall { grid-column: 1 / 3; }
  .copy { grid-column: 1 / 3; padding-top: 0; }
  .sq { grid-column: 1 / 3; width: 72%; justify-self: end;
    margin-top: 0; }
  .top nav a:not(:last-child) { display: none; }
  h1 { font-size: clamp(56px, 17vw, 96px); }
  .coord { display: none; }
}

/* Reveals: opacity and transform only. Skipped for reduced motion. */
.rv [data-rv] { opacity: 0; transform: translateY(26px);
  transition: opacity .8s cubic-bezier(.2, .7, .2, 1),
    transform .9s cubic-bezier(.2, .7, .2, 1);
  transition-delay: calc(var(--i, 0) * 90ms); }
.rv [data-rv].in { opacity: 1; transform: none; }

/* Without WebGL the photograph is toned in CSS: grey, then two blends. */
.css-look { background: var(--paper); }
.css-look > img { filter: grayscale(1) contrast(1.15);
  mix-blend-mode: multiply; }
.css-look::before { content: ""; position: absolute; inset: 0;
  background: var(--ink); mix-blend-mode: lighten; z-index: 1;
  pointer-events: none; }
.css-look.accent { background: var(--accent); }
[hidden] { display: none !important; }
```

## `.gitignore`

```
node_modules/
dist/
assets/generated/*
!assets/generated/.gitkeep
```
