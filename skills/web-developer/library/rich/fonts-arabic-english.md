# Rich sites: font loading for Arabic and English

Use when a page has Arabic, English or both, a large display headline, text
drawn on a canvas for a 3D scene, or a layout shift near the headline. It
extends [media and fonts](../../frameworks/media-and-fonts.md) (formats,
licences) and the Arabic rules in [scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md); it does not repeat
them.

Decision rule: the headline must paint in a readable face at once and
must not move when the real face arrives. Choose the cheapest way to
get there in this order: a system face (no download); a subset face with
a measured fallback; `font-display: optional`. Never ship a whole font
file where a subset serves.

Verified: 2026-12-13. Built and run here with Playwright and Chromium
(fonts served from a local server with a 700 ms delay on the font
URL). The only Arabic-capable fonts on this machine were DejaVu Sans
and Unifont, so the Arabic fallback shift could not be measured here;
the Latin shift was, and the Arabic steps are marked "not measured".

## 1. Subset by script, serve woff2

Built with `fonttools` (`pyftsubset`, MIT) on DejaVu Sans, a 760 KB
TTF:

```
pyftsubset full.ttf --flavor=woff2 --layout-features='*' \
  --unicodes="U+0600-06FF,U+0020-007E,U+200C-200F,U+061C,U+25CC" \
  --output-file=arabic-sub.woff2
pyftsubset full.ttf --flavor=woff2 --unicodes="U+0020-007E" \
  --output-file=latin-sub.woff2
```

Results: Arabic subset 28.5 KB, Latin subset 15.1 KB. The range holds
the Arabic block, Latin basics, the zero-width joiner marks, the Arabic
letter mark and the dotted circle that carries stand-alone marks.
Add U+0750-077F only if names in the content need those letters.

Rule: keep the layout features. Arabic joins letters through the
`init`, `medi`, `fina`, `isol`, `rlig`, `liga`, `mark` and `mkmk`
features; a subset that drops them draws separate letters. Built: the
same line of Arabic measured 516 px wide in the full font and 516 px
in the subset with features kept (35 of 23,782 pixels differed,
hinting only), and 633 px, drawn unjoined, in the subset made with
`--layout-features=''`. Decision rule: always `'*'` for Arabic; the
saving from dropping features (19.5 KB against 28.8 KB here) is not
worth broken words. [judgment]

Default: one Arabic subset and one Latin subset per family, a variable
font if the family has one. Depart: a brand face that only has Latin
glyphs gets a separate Arabic partner chosen for the same weight and
x-height; both are subsets. Trap: subsetting by the text of today's
page; a new word then draws in a fallback. Subset by script range, not
by string, unless the page is fixed.

## 2. `unicode-range` and what a page fetches

```css
@font-face{font-family:"Face";src:url(latin-sub.woff2) format("woff2");
  font-display:swap;unicode-range:U+0020-007E}
@font-face{font-family:"Face";src:url(arabic-sub.woff2) format("woff2");
  font-display:swap;unicode-range:U+0600-06FF}
```

The browser fetches a face only when a character in its range is
drawn. [S816] Built: the English page requested only the Latin file;
the mixed Arabic and English line requested both.

Preload ignores `unicode-range` and fetches what you name. [S806]
Rule: preload one file, the one the headline needs: the Latin file on
the English page, the Arabic file on the Arabic page. The server
writes the right `<link rel="preload" as="font" type="font/woff2"
crossorigin>` for the page language. Trap: preloading both; the
unused file costs link on a phone and the poster pays. A font preload
needs `crossorigin` even on the same origin, or it is fetched twice.
[S806]

## 3. `font-display`: swap, optional, and the shift

`swap` shows the fallback at once and swaps when the face arrives;
`optional` gives a short block period and no swap after it, so a late
face is used from the next page. [S815] A swap that changes the line
length moves everything below it. [S805]

Built (Latin paragraph, five lines, face delayed 700 ms, fallback
Carlito, a 20 px tall button below):

| Variant | Button moved | Layout shift score |
|---------|--------------|--------------------|
| `swap`, plain fallback | 250 to 280 px | 0.0231 |
| `optional` | 0 | 0 |
| `swap`, fallback tuned with `size-adjust` | 280 to 280 | 0.0016 |

Rules:
1. **Display headline**: `swap` with a tuned fallback, so the
   words show at once and do not move.
2. **Body text**: `optional` if the brand allows the system face on a
   first visit, else `swap` with the same tuning.
3. **A face a returning visitor already holds** is served from cache,
   so `optional` then shows the web face from the second visit.
4. The score of 0.0231 is under the 0.1 line alone; on a long Arabic
   page with several faces the sum is not. Measure the page. [S805]

## 4. Tune the fallback from a measurement

```css
@font-face{font-family:"FaceFB";
  src:local("Carlito Regular"),local("Carlito-Regular");
  size-adjust:123.2%;ascent-override:93.7%;descent-override:23.8%;
  line-gap-override:0%}
body{font-family:"Face","FaceFB",sans-serif}
```

`size-adjust` scales every metric of the fallback by the percentage.
[S814] The three overrides set its vertical metrics to the web
face's. [S805] Find the numbers by measurement, not from the font
header:

```js
// width of one long string in each face, same size, no wrapping
const w = (fam) => { s.style.fontFamily = fam;
  return s.getBoundingClientRect().width; };
const sizeAdjust = (w('Face') / w('Carlito') * 100).toFixed(1);
```

Built: the OS/2 average character width of the two faces differed by
1 percent (99 percent), but the same sentence measured 1339 px in the
web face and 1087 px in the fallback: 123.2 percent. Using the header
number would have left the shift in place. Decision rule: measure a
real sentence in the real language at the real size. Tools that do the
sum from metrics (`@capsizecss/core`, `fontaine`, MIT) are fine for a
first value; confirm with the measurement. [S846]

Not measured here: Arabic fallbacks. Each system draws Arabic in a different
face (Apple, Windows and Android differ), so one tuned rule cannot fit all.
Default for Arabic body text: the client's brand face, else IBM Plex Sans
Arabic, subset; the system stack is only the fallback. Default for Arabic
display text: the subset face with
`swap`, a two-percent tolerance on line length in the layout (leave
room, do not fit to the pixel), and the headline set to a fixed number
of lines. Check the Arabic page on the three common systems before
launch and write "emulated, not a device" where it was. [judgment]

## 5. Text inside a 3D scene

Words in a scene are a 2D canvas uploaded as a texture ([scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)). The face must be
loaded before the first draw, or the texture bakes the fallback.

```js
const t = 'ورشة دبي للدراجات والسيارات';
await document.fonts.load('40px Face', t);   // loads the faces needed
ctx.direction = 'rtl';
ctx.font = '40px Face';
ctx.fillText(t, canvas.width, 50);           // right edge for rtl
texture.needsUpdate = true;
```

Built: before `document.fonts.load` the canvas measured the string
at 507.9 px (fallback); after it, 516.1 px, equal to the DOM width of
516 px, so the canvas shaped the Arabic as the page does. Decision
rule: await the load, redraw, then flag the texture. Trap: drawing at
module start. A second trap: one glyph per letter; draw the whole
word, so joining is kept.

## 6. Load order for the headline

1. The headline is HTML text in the first response.
2. The face it needs is preloaded (section 2).
3. The fallback is tuned (section 4), so the headline's first paint is
   its last layout.
4. Everything else in the family loads after `load`.

This is what decides LCP on a full-bleed hero, because the viewport
covering poster is not counted ([loading order](loading-order.md),
section 2). Depart when the headline is part of the scene and not
HTML: it must still exist as HTML for readers and search.

## Fits and does not fit

- **System stack for Arabic body, subset face for display**: fits only the
  fallback while the face loads; does not fit a brand whose Arabic type is part
  of the identity (use the subset for all).
- **`optional`** against **tuned `swap`**: optional fits body text on a
  site with many return visits; tuned swap fits a display headline that
  must show the brand face on the first visit. Plain swap fits neither.
- **One Arabic subset by script range** against **a subset by page
  text**: the range fits any site with editable content; page text fits
  a fixed page that never changes.

Font licences, pairings and which face to choose are unit W5's: see [font
licences](../../../design-foundations/fonts/licences-in-practice.md) and [choose
by register](../../../design-foundations/fonts/choose-by-register.md). This file
covers only loading.

## 7. Right to left on the Arabic page

- `lang="ar" dir="rtl"` on the document element; logical properties
  (`margin-inline-start`) in the CSS.
- Line height 1.6 to 1.8 for Arabic body text, because marks sit above
  and below the line [judgment]; no `letter-spacing`.
- Numbers: Western digits unless the brand sets Arabic-Indic digits;
  the face must carry the ones used.
- Test the headline with the real string at 320 px and at 1440 px.

## 8. Three more Arabic faces, licences read

All three are listed with licence "OFL" in the Google Fonts
repository and carry an OFL text in their own repository, read
15 Dec 2026 [S41142][S41143][S41144]. The OFL lets you self-host and
subset them for client work; it does not let you sell the font
alone, and a subset keeps the licence file beside it.

| Face | Arabic and Latin | Weights | Use |
| --- | --- | --- | --- |
| Readex Pro | both | variable 160 to 700, one more axis | headlines, UI |
| Almarai | both | static 300, 400, 700, 800 | body and headlines |
| Vazirmatn | both | variable 100 to 900 | headlines, body |

- Readex Pro: its OFL names a Reserved Font Name ("RevReading
  Lexend"); a modified, renamed subset must not use it [S41142].
  The extra axis `HEXP` (0 to 100) widens letters; leave it at its
  default for a headline and measure before you vary it.
- Almarai: static files, so one file per weight; two weights keep to
  the budget above [S41143].
- Vazirmatn: the project calls itself a Persian and Arabic font
  [S41144]. Check an Arabic proof for the digits and for forms a
  Persian face draws differently, such as the kaf and yeh, before
  you choose it for UAE copy [judgment].
- Subset each by script as in section 1, keep the layout features,
  and serve woff2. Each is one more face; the two-weight limit still
  holds. Measure the real file sizes [judgment].

## Failure modes

- A whole TTF served to the page.
- Preloading both scripts, or a font preload without `crossorigin`.
- A subset made without layout features: words come out unjoined.
- A fallback tuned from header numbers, not from a measured string.
- Drawing canvas text before the face is loaded.
- Claiming a layout-shift score from the Latin test for the Arabic page.

## Related

[Media and fonts](../../frameworks/media-and-fonts.md),
[scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md),
[loading order](loading-order.md),
[performance budget](../../frameworks/performance-budget.md),
Arabic editor pack for the words.
