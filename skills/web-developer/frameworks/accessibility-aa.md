# Accessibility to WCAG 2.2 level AA

Use when building, reviewing or auditing a page. No automatic test
proves conformance; automated tools find only part of the problems.
[S11]

Verified: 2026-12-14

## Status

- WCAG 2.2 is the W3C Recommendation of 12 December 2024; content
  that meets 2.2 also meets 2.1 and 2.0. WCAG 3.0 is a draft only.
  [S10][S43][S44]
- New AA criteria in 2.2: 2.4.11 focus not obscured, 2.5.7 dragging
  movements, 2.5.8 target size (24 by 24 CSS px), 3.3.8 accessible
  authentication. 3.3.7 redundant entry and 3.2.6 consistent help are
  level A. 4.1.1 parsing was removed. [S10]
- UAE: TDRA issued the National Digital Accessibility Policy on
  18 March 2024; the policy page covers websites, apps and digital
  interfaces. [S47] The UAE Design System says the policy needs WCAG 2.1
  AA at least for public services, and that 2.2 AA also meets that;
  how far it binds private marketing sites is not confirmed. [S12]
  Build to 2.2 AA anyway.

## The failures that recur

WebAIM's 2026 survey of home pages found these on: low-contrast text
83.9%, missing alt text 53.1%, missing form labels 51%, empty links
46.3%, empty buttons 30.6%, missing page language 13.5%. These six make
up 96% of detected errors. [S11] Fix them first.

## Checks, in order

1. **Language**: `lang` on `<html>` (`en` or `ar`); phrases in
   another language carry their own `lang`. [S55]
2. **Contrast**: text 4.5:1, large text 3:1; UI components and icons 3:1
   against neighbours. [S45][S46] Check brand colours before build; ask
   the graphic-designer for an accessible alternative when a brand colour
   fails, and escalate if the client insists.
3. **Alt text**: informative images say what matters; decorative images
   `alt=""`. Do not repeat the text beside the image.
4. **Names**: every link, button and field has a name a screen reader
   can read; icon buttons need `aria-label`.
5. **Labels**: every input has a visible `<label for>`; placeholder is
   not a label. Use valid `autocomplete` tokens (`given-name`, `email`,
   `tel`); they also meet 1.3.5. [S52]
6. **Keyboard**: tab through the whole page. Focus visible, logical
   order, no trap, and focused items not hidden under a sticky header
   or cookie banner (2.4.11). [S10]
7. **Target size**: pointer targets at least 24 by 24 CSS px, or spaced
   so a 24 px circle on each does not meet another. [S10] On mobile
   aim for 44 px for the main button [judgment].
8. **Forms**: errors named in text next to the field and linked with
   `aria-describedby`; do not make people retype data already given
   (3.3.7). [S10]
9. **Motion and media**: captions for speech video; no autoplay with
   sound; respect `prefers-reduced-motion`. The query matches when the
   visitor turned on the device setting to remove or replace motion;
   it is supported in all current browsers since January 2020. Scaling
   and panning of large objects are the usual triggers, so a 3D scene
   or a parallax hero needs a still or slow-fade alternative, not only
   a shorter animation. Test with the setting on. [S12307]
10. **Zoom**: content works at 200% zoom and 320 px width without
    horizontal scroll.
11. **Direction**: Arabic pages use `dir="rtl"` on `<html>`; see
    [bilingual RTL](../playbooks/bilingual-rtl-pages.md).

## Tools

An automated checker (axe, WAVE, Lighthouse accessibility audit) plus a
scripted pass: the keyboard walk in `packages/site-judge`;
no screen-reader tool exists, so none is claimed. Record what you used
in the `qa-report`.

```html
<label for="phone">Mobile number</label>
<input id="phone" name="phone" type="tel" autocomplete="tel"
  inputmode="tel" required aria-describedby="phone-err">
<p id="phone-err" hidden>Enter a UAE mobile, like 050 123 4567.</p>
```

Checked: valid HTML5 (`type="tel"`, `autocomplete` token `tel`).
`inputmode` only hints the keyboard and enforces nothing. [S53][S54]

## When the standard move is wrong

- An overlay widget sold as "AA in one line": it does not repair
  markup. Fix the page. [judgment]
- A cookie banner that covers the focused control fails 2.4.11; make
  it non-sticky or give the page scroll padding.
- Contrast of text over a hero image changes with the crop; test at
  the narrowest and widest crop.

## Choosing

- **Automated checker only** (axe, WAVE, Lighthouse): a quick sweep of
  many pages. Never as the sign-off; it finds only part of the
  problems.
- **Checker plus keyboard walk**: every build and every launch. The
  default for a client page; cheap and finds focus and order errors.
- **Add a screen-reader pass** by a person or a service when the
  page has a form that takes payment or a booking, a 3D control or a
  custom widget. Not needed for a static text page. State plainly
  when none was run.
- **Overlay widget**: not an option for conformance; fix the markup.
- Decide by risk: the more a visitor must do on the page, the more
  manual passes it needs. [judgment]

## Failure modes

- A pass in the automatic tool treated as conformance.
- Arabic text in an image: unreadable to screen readers and
  untranslatable. Use real text.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
