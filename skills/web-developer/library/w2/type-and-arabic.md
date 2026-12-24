# Type motion: splitting text, Arabic shaping and right to left

Use when a heading should reveal by line or word, a headline should
animate on scroll, a counter or a scramble is wanted, or any text
that moves is in Arabic. It holds the split method for both scripts,
the render test that proves Arabic is intact, and the fonts trap.

Decision rule: split Latin text by line or word, and Arabic text by
word only. Never move single Arabic letters. Keep the full sentence in
one `aria-label`, hide the pieces from screen readers, and re-split
when fonts load or the width changes. [S602][S616]

Verified: 2026-12-13. Rendered in Chromium 158 with Playwright, using
Noto Naskh Arabic (SIL Open Font Licence) as the Arabic face, device
scale factor 1. [S635]

Map: why letters break, line 21; the
splitter, line 47; GSAP SplitText, line
93; type motion rules, line 148.

## What breaks Arabic, measured

Arabic letters take a form by position (isolated, initial, medial,
final) and join to the next letter. A letter in its own box cannot see
its neighbours. [S630] The test: render one Arabic heading five ways
and count differing pixels against the plain heading (a 520 by 200
screenshot, pixelmatch threshold 0.1). The heading is
"تمور من النخلة إلى العلبة تُعبّأ في دبي كل صباح" (dates from the
palm to the box, packed in Dubai every morning):

- Words, each an inline-block `span`, spaces kept between them: 0
  pixels different. Identical to the plain heading.
- Letters, each an inline-block `span`: 11,032 pixels different. The
  joins break and the spaces between words vanish (looked at: the
  letters stand apart in isolated shapes).
- Letters, each a plain inline `span`: 2 pixels different. Chromium
  keeps shaping across inline spans, but an inline span cannot take a
  `transform`, so it cannot be animated. Do not rely on it.
- `letter-spacing: 0.05em` on the heading: 4,754 pixels different.
  The word shapes widen. MDN says letter spacing may leave Arabic
  looking broken, and that non-zero spacing switches off optional
  ligatures. [S616]

Decision rule: Arabic moves by word, by line, or as a block. A
tracking effect (letters drifting apart) is a Latin-only effect.

## The open splitter

Default: whole words, each an inline-block `span`, a space kept
between spans, `aria-label` on the parent, `aria-hidden` on the
pieces, and a `--dir` custom property so one keyframe works in both
directions.

```js
// Arabic-safe split: whole words, logical direction, one label.
export function splitWords(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.style.setProperty('--dir', getComputedStyle(el).direction === 'rtl'
    ? '-1' : '1');
  el.textContent = '';
  const spans = text.split(/\s+/).map((w, i, all) => {
    const s = document.createElement('span');
    s.textContent = w;
    s.setAttribute('aria-hidden', 'true');
    s.style.display = 'inline-block';
    el.append(s);
    if (i < all.length - 1) el.append(' ');
    return s;
  });
  return spans;
}
```

Use `--dir` in the animation: a start offset of
`translate: calc(var(--dir) * -24px) 0` puts each word 24 px before
its place in the reading direction, so it slides in the reading
direction in both scripts. Measured on the Arabic heading: `--dir`
was -1 and the first word's computed translate was 24 px.

Measured: the words version of the Arabic heading rendered with 0
pixels of difference from the plain heading (above), and the spans
carried `aria-hidden` with the full text in the label.

Trap: a word that wraps. Inline-block words wrap like text, so the
line breaks are the same as the plain paragraph. Do not set
`white-space: nowrap` on the spans.

Trap: split text that never un-splits. On resize the line breaks
change and a per-line split is wrong. Re-split on resize and after
fonts load, or split by word only.

## GSAP SplitText (reading a reference only)

Not used in our builds (4dx): split with the open splitter above. What
follows is how to read a page that runs SplitText.

SplitText (in the free GSAP plugins since the licence change)
splits into `lines`, `words`, `chars`; adds `aria-label` to the parent
and `aria-hidden` to the pieces by default; offers `mask` (an extra
clipping wrapper) and `autoSplit` with `onSplit`, which re-splits when
fonts finish loading or the width changes and reverts the old
animation. [S602][S600] Rules from its docs: split only what you
animate; with `autoSplit`, create the animation in `onSplit` and
return it. [S602]

One call serves both scripts; the script decides the type:

```js
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);
const rtl = (el) => el.closest('[dir="rtl"]') !== null;
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  document.querySelectorAll('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: rtl(el) ? 'words' : 'lines, words',
      mask: rtl(el) ? 'words' : 'lines',
      autoSplit: true,
      onSplit(self) {
        const parts = rtl(el) ? self.words : self.lines;
        return gsap.from(parts, {
          yPercent: 110, duration: 0.8, ease: 'power4.out',
          stagger: 0.07,
        });
      },
    });
  });
});
```

Measured at a 420 px column, 40 px type: the English heading was split
into 22 `aria-hidden` pieces and kept its full `aria-label`; the
Arabic heading gave 10 word wrappers (one per word) and its full
`aria-label`. The animation ran, ending with the words in place; no
console error. With reduce, both headings were left untouched: no
wrappers and no label added, because the split sits inside the
no-preference branch (a first version did not, and the audit script
caught it).

Depart when: the headline holds links or `strong` (SplitText's built
in aria hides them from screen readers). The docs advise
`aria: "none"` plus a screen-reader-only copy. [S602]
Trap: the heading is the page `h1` and Google may index the split
form. SplitText's docs say keep `aria: "auto"` and a title and
description, so the label carries the sentence. [S602]

## Rules for type in motion

- Reveal by line with a mask (text rises from a clipped box) is the
  premium default: duration 0.7 to 0.9 s, ease-out strong, stagger 60
  to 90 ms. [S634][S632] [judgment]
- Never animate type before the font is loaded: the metrics change
  and the split is wrong. Wait for `document.fonts.ready`, as above.
- A headline is LCP on most pages. Do not hold it hidden for more than
  the tween; a split reveal delays LCP by the font wait plus the
  tween. For the above-the-fold heading, use a CSS-only rise.
- Counters and scrambles: a short function on `requestAnimationFrame`
  that writes `textContent`. Arabic digits (Eastern Arabic-Indic) must
  render in the same system the page uses; never scramble Arabic.
- Kinetic type that follows scroll needs a reduced-motion state that
  shows the finished line. [S634]
- Text morphing (one word becoming another, letter by letter) is for
  short Latin words only: the full string sits in `aria-label`, the
  finished text shows under reduced motion, nothing shifts the layout,
  and an Arabic word swaps by cross-fade, never by letter. [judgment]
- Two scripts in one heading (a brand name in Latin inside Arabic):
  split by word, test the line, and set `dir="auto"` on the span with
  the Latin word. Mixed lines are where the bidi order breaks.

## Fits and does not fit

Fits: Headline reveals by line or word; Arabic by word only; counters.
Does not fit: Arabic letter effects (never); an LCP headline; body text; links
  inside split text without an aria plan.
Fallback when it does not fit: a CSS-only rise on the heading. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- Per-letter `span` on Arabic. Fails the render test above.
- `letter-spacing` on any Arabic element, including through a
  utility class applied to a whole component.
- A split heading whose `aria-label` is missing: a reader announces
  one word at a time.
- Animation timing that ignores the font swap: the reveal runs on the
  fallback font, then the text jumps. Use `font-display` and the
  `fonts.ready` promise together.
