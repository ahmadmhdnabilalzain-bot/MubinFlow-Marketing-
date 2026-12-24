# Accessibility to WCAG 2.2 level AA

Use when building, reviewing or auditing a page. No automatic test
proves conformance; automated tools find only part of the problems.
[S11]

Verified: 2026-12-14; additions sourced 2026-12-16

Map: Status and Recurring failures first; "Checks, in order" is the
build list; "Media alternatives" for video and audio; "Tools" and
"The testing mix" for what each test catches; "Choosing" and
"Failure modes" last. Target is WCAG 2.2 AA, never a claim of
conformance.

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
- Currentness: re-read the WCAG status page and this file's Verified
  date once a quarter, and before any audit that quotes a criterion;
  a changed status is a change to this file. [judgment]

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
7. **Target size**: on a phone anything tapped is 44 by 44 CSS px or
   more (48 preferred for icon-only buttons), with 8 px between
   neighbours [judgment]. The WCAG 2.2 AA floor (2.5.8), 24 by 24, or
   spacing that keeps 24 px circles apart, is for desktop-only
   controls, never the phone target [S10].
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
12. **Lists and tables**: real `<ul>` or `<ol>` for lists; tabular data
    in `<table>` with `<th scope>` and a `<caption>`; never a table
    for layout. [S45615]
13. **Custom controls**: a custom button answers Enter and Space; tabs,
    menus and comboboxes follow the pattern's arrow-key map (tabs:
    arrows move focus, Enter or Space activates). Native element first.
    [S45614]
14. **Traps**: Tab out of every widget, modal, embed and chat box; focus
    must leave by keyboard, or the exit key is stated (2.1.2). [S45612]
15. **Dialogs**: a name from its heading (`aria-labelledby`); native
    `dialog.showModal()` makes the rest inert and sets focus to the
    first focusable or the `autofocus` element; Esc closes. [S45620]
16. **Hover and focus content**: a tooltip or menu opened by hover or
    focus can be dismissed, hovered over and stays until dismissed
    (1.4.13). [S45613]
17. **Animation**: no text, control or state is reachable only through
    an animation; every reveal ends in a state that stays. [judgment]

## Media alternatives

- Captions: synchronised captions for the speech in prerecorded video
  (1.2.2, level A), naming speakers and meaningful sounds. [S10][S45601]
  One file per language, `<track kind="captions" srclang>` with WebVTT.
  [S45629] Caption both languages when both are spoken or offered
  [judgment].
- Transcript: audio-only content needs a text equivalent (1.2.1);
  video-only needs one or an audio track. Put it beside the player.
  [S45602]
- Audio description: spoken description of prerecorded video where the
  pictures carry meaning the audio lacks (1.2.5, level AA). None is
  needed when the soundtrack already carries all of it. [S10][S45603]
- Controls: every custom player button (play, mute, captions, full
  screen) has a name, a key and a visible focus ring. [judgment]
- Record in the `qa-report` which of the three was made, or "none
  produced"; state it plainly.

## Tools

An automated checker (axe-core, WAVE, Lighthouse accessibility audit)
plus a scripted pass: the keyboard walk in `packages/site-judge`;
no screen-reader tool exists, so none is claimed. Record what you used
in the `qa-report`.

## The testing mix

Run each test below and record run or not run. No one test is enough;
the set targets WCAG 2.2 AA and proves nothing by itself.

- **Automated (axe-core and similar)**: every page, both languages.
  Catches missing names, alt, labels, language, invalid ARIA and
  contrast on flat colour. A vendor study of its own audits found 57
  percent of issues by volume, so a pass leaves about half untested.
  [S45600] Misses: whether alt text is right, reading order, focus
  that is visible but hidden, text over images.
- **Keyboard only**: Tab, Shift+Tab, Enter, Space, Esc, arrows, no
  mouse. Catches traps, bad order, lost or hidden focus, and custom
  controls that ignore keys. [S10]
- **Screen reader**: names, roles, states announced, reading order,
  mixed Arabic and Latin. The agent cannot run one and no person is
  asked to: write the script and mark it UNVERIFIED with the residual
  risk.
- **Zoom and text resize**: 200% text size and 320 px reflow (the same
  as 1280 px at 400% zoom), then the text-spacing values. Catches
  clipped text, fixed-height boxes, controls pushed off screen. [S45610][S45611]
- **Reduced motion**: setting on. Catches motion that does not stop and
  content that exists only after an animation. [S12307]
- **Forced colours and contrast**: emulate `forced-colors: active` and
  `prefers-contrast: more`. Catches icons, borders, focus rings and
  controls that vanish. [S252][S265][S268] See
  [colour modes](colour-modes-and-status.md).
- **Cognitive-load read**: an agent reads the page as a first visitor:
  one task per screen, plain words, no timing pressure, nothing to
  remember between steps, no motion near a form, an error can be
  undone. Objectives from W3C's cognitive guidance. [S45609][judgment]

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
- **Screen-reader risk**: a page with payment, booking, a 3D control or
  a custom widget lists it as residual risk in the `qa-report`, with the
  script. No screen-reader pass is run or claimed.
- **Overlay widget**: not an option for conformance; fix the markup.
- Decide by risk: the more a visitor must do on the page, the more
  manual passes it needs. [judgment]

## Failure modes

- A pass in the automatic tool treated as conformance.
- Arabic text in an image: unreadable to screen readers and
  untranslatable. Use real text.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
