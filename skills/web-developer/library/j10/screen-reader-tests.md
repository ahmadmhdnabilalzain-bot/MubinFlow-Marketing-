# Screen-reader test scripts

Verified: 2026-12-14 (WebAIM survey, NVDA guide, Apple guide, APG read;
accessibility tree printed here with Playwright).

Use when: a page must be tested with assistive technology, an audit
asks for a screen-reader pass, or a widget (menu, dialog, tabs, form)
is custom. Not for: the standard itself (see [accessibility AA](
../../frameworks/accessibility-aa.md)); 3D and motion cases (see
[accessibility 3D motion](../rich/accessibility-3d-motion.md)).

Map: which readers from "Which readers"; the script from "The script";
Arabic and mixed pages from "Arabic pages"; cheap checks from "Before
a device"; the choice from "Choosing".

## Which readers

- WebAIM's 2024 survey (survey 10): JAWS 40.5 percent and NVDA 37.7
  percent as primary desktop reader, VoiceOver 9.7 percent; 71.6
  percent of respondents use more than one. Common pairs: JAWS with
  Chrome 24.7 percent, NVDA with Chrome 21.3, NVDA with Firefox 10.0,
  VoiceOver with Safari 7.0. [S8610]
- The survey is worldwide and mostly English-speaking respondents; the
  UAE mix is not published here. Tag [judgment] and ask the client for
  the audience's devices on the day.
- Rule: test with NVDA and Chrome on Windows (free), VoiceOver and
  Safari on macOS and on iPhone. Add JAWS (paid, settled by the
  managing-director agent) only for a contract that names it.
  [S8610][S8611][S8612]

## The script

Run it per template, not per page. Turn the screen off or look away.
1. Page load: title is announced and unique; language is right.
2. Landmarks: list them (NVDA elements list, VoiceOver rotor); there
   is one `main`, named `nav`s, a skip link first. [S8611][S8612]
3. Headings: list them; one `h1`, no skipped level, each says what
   follows.
4. Tab through everything: order matches the visual order, focus is
   visible, nothing traps, no dead stop.
5. Each control announces name, role, state: a button says "Book,
   button", a toggle says on or off, a menu says expanded or
   collapsed.
6. Forms: each field announces its label and "required"; an error is
   announced when it appears and focus goes to the first one.
7. Dialog: opening moves focus in, Escape closes, focus returns to the
   opener, the page behind is not reachable.
8. Live changes (added to basket, search results): announced once, not
   repeated and not silent.
9. Images: informative ones have a text; decorative ones are skipped.
10. Links: every link makes sense from the elements list.
- Mode: NVDA has browse mode (arrow keys read) and focus mode (keys go
  to the control); `NVDA+space` toggles; a custom widget that needs
  focus mode should switch it automatically with the right role. [S8611]
- Record: reader, version, browser, step, result, fix. A pass that does
  not name the combination is not a test.
- Rule: use native elements first; ARIA only where none exists. No ARIA
  is better than bad ARIA. [S8613]
- Trap: testing with the mouse; a screen-reader user reads and tabs.
- Trap: trusting an automated tool alone; it finds missing names, not
  a wrong order or a confusing announcement. [judgment]

## Arabic pages

- Switch the reader's voice or use one that reads both languages; check
  that the page `lang` is `ar` and an English phrase inside has its own
  `lang="en"` so the voice switches. [judgment]
- Check reading order in a right-to-left layout: the DOM order is the
  reading order; do not reorder with CSS only. [judgment]
- Numbers and phone numbers: listen to them; a number in an Arabic
  line should read as a number. See [fonts Arabic English](
  ../rich/fonts-arabic-english.md).

## Before a device

- Print the accessibility tree and read it as the reader would.
- Tab through with the keyboard and note the order.

## Ran here

- Playwright `ariaSnapshot` on a small page printed: `button` with no
  name (an icon-only button), an `img` with no text, and a `div` with
  `role="button"` named "Fake". The tab order printed: skip link, two
  nav links, the input, "Book", the unnamed button, the div. The
  unnamed button and image are the faults a reader would hit.
- Not run: NVDA, JAWS and VoiceOver (need Windows, a paid licence or
  an Apple device; no such device here). The script above is therefore
  from the vendor guides, not heard.

## Choosing

- NVDA with Chrome, free: the first pass on any site. Misfit: it is
  not a Safari test.
- VoiceOver with Safari on iPhone: any site with phone traffic, which
  is most UAE sites. Misfit: not a desktop check.
- JAWS: a government or enterprise contract that lists it. Misfit: a
  small brochure; the cost is not justified [judgment].
- Tree print plus keyboard pass: a daily check while building. Misfit:
  it does not replace a reader pass before launch.

## Quality gate

- Each template has a record against the script with reader, browser
  and result.
- No unnamed control or image in the tree print.
- Dialogs, forms and menus pass steps 4 to 8.
- Gaps (a reader not run) are listed in the handover.
