# Accessible design: decisions before the build

Use at design stage, before the markup exists. The build checks and the
audit order live in [Accessibility to WCAG 2.2 AA](accessibility-aa.md);
this file sets what the design must contain so that the build can pass.

Verified: 2026-12-16

Map: "Order a senior works in" is the design list; then Arabic
specifics, tools, overlays, failure modes, and Choosing last.

## Order a senior works in

1. **Set the target.** WCAG 2.2 level AA for every client site, as
   agency practice. [S10] The UAE National Digital Accessibility
   Policy exists; how far it binds a private marketing site is not
   confirmed. [S47][S12] Do not write that a site "complies".
2. **Fix colour first.** Every text and background pair at 4.5:1;
   large text (24 px, or 18.66 px bold) and UI parts at 3:1. Check
   hover, focus, disabled and the text over images at both crops.
   [S10] Done when the token table shows a ratio per pair.
3. **Never use colour alone** for status, error or a chart series:
   add an icon, text or a pattern (WCAG 1.4.1). [S10]
4. **Design focus on purpose.** A visible focus ring on every control:
   a 3 px outline offset 2 px (2 px is the standard's floor), 3:1
   against control and page, never hidden under a sticky header or
   banner (2.4.11, AA). [S10] A bigger, higher
   contrast ring (2.4.13) is AAA and a good aim. [S10][judgment]
5. **Set the reading order.** One `<h1>`, a heading per section, no
   level skipped; the visual order matches the DOM order so tab order
   and screen readers agree.
6. **Design every state:** error, empty, loading, success. Error text
   sits next to the field and names the fix. [S10]
7. **Plan motion.** Anything that moves on its own for over 5 seconds
   needs pause, stop or hide (2.2.2, A); nothing flashes more than
   three times a second (2.3.1, A). Honour `prefers-reduced-motion`.
   [S10][S192] See [motion design](motion-design.md).
8. **Design for text change.** Users may enlarge text 200%, change
   spacing, or translate; fixed-height boxes and text in images fail.
9. **Write for the screen reader.** Landmarks, link text that works out
   of context ("Book laser consultation", not "Click here"), alt text
   by purpose (decorative `alt=""`).
10. **Design authentication and help.** No puzzle-only login (3.3.8);
    help or a contact route in the same place on every page (3.2.6);
    do not ask for the same data twice (3.3.7). [S10]
11. **Plan media alternatives.** Every video with speech gets captions,
    every audio clip a transcript, and a film whose pictures carry
    meaning the sound lacks an audio description; budget them in the
    plan, not at launch. Rules in
    [accessibility AA](accessibility-aa.md). [S45601][S45602][S45603]
12. **Keep cognitive load low.** One task per screen, plain words, one
    primary action, no timer on a form, no motion beside a field,
    nothing to remember between steps. [S45609][judgment]
13. **Design for forced colours.** Borders, icons and focus rings must
    survive a limited palette: use `currentColor` and real borders,
    not background-only cues. [S252][S265][judgment]

## Arabic and bilingual specifics

- Arabic needs `lang="ar"` and `dir="rtl"`; the UAE Design System says
  Arabic and English must be equally accessible. [S12][S13]
- Arabic text in an image fails: use live text.
- Write the screen-reader script for Arabic: reading order and the
  pronunciation of mixed Arabic and Latin (phone numbers, brand names)
  are the usual faults. No tool runs it, so mark it UNVERIFIED. Ask the
  `arabic-editor` to check the words.
- Numerals: choose Western or Eastern Arabic digits per brand and use
  one set per page; add `lang` to phrases in another language.

## Tools and what this agent can do

- Automated scanners (axe, WAVE, Lighthouse): find only part of the
  faults, so a pass is never conformance. [S11] The agent runs the
  scan itself with `packages/site-audit` and reads the report; `site_look`
  returns measured facts
  such as headings, links, forms and colours.
- Contrast ratios: the agent computes them from its token table.
- The full testing mix (axe-core, keyboard, zoom, reduced motion,
  forced colours, cognitive read) and what each catches is in
  [accessibility AA](accessibility-aa.md).
- Screen readers (VoiceOver, TalkBack, NVDA): no tool here runs them, so no
  screen-reader pass is claimed. The agent writes the test script: five tasks,
  read aloud, with the
  expected announcements.
- Not available: the agent cannot hear a screen reader or press a key.

## Overlays and widgets

An accessibility overlay sold as a one-line fix does not repair markup;
refuse it and fix the page. [judgment]

## Failure modes

- Brand colour fails 4.5:1: ask the `graphic-designer` for an
  accessible variant; escalate if the client refuses.
- Placeholder text used as the label.
- Cookie banner covering the focused control (2.4.11).
- Carousel auto-advancing with no pause (2.2.2).
- Icon-only buttons with no name.

## Worked example: Sahaab Skin Clinic

The brand teal on white measures 3.4:1, so body links fail. The design
system takes a darker teal for text and keeps the brand teal for large
fills with dark text. The booking form gets visible labels, a
`tel` field with a UAE example in the hint, errors beside the field,
and a 3 px focus ring. The consent banner is non-sticky on phones.
Result recorded in the `qa-report` with the tools used.

## Choosing

- **Target AA, or AAA on parts**: AA for every client site; AAA only for
  the parts a brief names (body text contrast on a long-read, an
  accessibility statement page). AAA as a blanket target is not
  reachable for most visual identities and is not what the standard asks.
- **Fix in the design, or in the build**: contrast, target size, focus
  order and error wording are cheaper at design stage; markup and ARIA
  faults belong to the build checks in
  [accessibility AA](accessibility-aa.md). Does not fit: a build with
  no design stage, where the checks go straight to the page.
- **Scanner, or manual pass**: scanner on every page for the cheap
  faults; a keyboard pass and a written screen-reader script on the
  top three journeys. A scanner pass never proves conformance.
- **Overlay widget, or fix the page**: fix the page, always.
- **Near alternative for a tight budget**: keyboard, zoom to 400% and
  contrast on the home, form and checkout pages only, with the rest
  listed as known gaps in the hand-over. [judgment]
