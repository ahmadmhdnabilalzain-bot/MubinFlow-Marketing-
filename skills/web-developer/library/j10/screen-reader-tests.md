# Screen-reader test scripts

Verified: 2026-12-14 (WebAIM survey, NVDA guide, Apple guide, APG read;
accessibility tree printed here with Playwright).
Re-read 2026-12-14: WebAIM survey 11 (July to August 2026, 1,780
responses) replaces survey 10; NVDA guide 2026.3.2 [S20625][S20626].

Use when: a page must be tested with assistive technology, an audit
asks for a screen-reader pass, or a widget (menu, dialog, tabs, form)
is custom. Not for: the standard itself (see [accessibility AA](
../../frameworks/accessibility-aa.md)); 3D and motion cases (see
[accessibility 3D motion](../rich/accessibility-3d-motion.md)).

Our agents run no screen reader and claim no pass (see [accessibility
AA](../../frameworks/accessibility-aa.md)): they do "Before a device"
below. The reader script judges a client's own report.

Map: which readers from "Which readers"; the script from "The script";
Arabic and mixed pages from "Arabic pages"; cheap checks from "Before
a device"; the choice from "Choosing".

## Which readers

- WebAIM's 2026 survey (survey 11, 1,780 responses): JAWS 55.0 percent,
  NVDA 32.9 and VoiceOver 6.5 as primary desktop reader; 70.3 percent
  use more than one. Pairs: JAWS with Chrome 31.2, NVDA with Chrome
  17.3, JAWS with Edge 17.0, NVDA with Firefox 9.1, VoiceOver with
  Safari 4.3. [S20625]
- Regions differ: in Africa and the Middle East NVDA leads JAWS 83.0 to
  13.6 percent as primary reader (88 respondents from that region of
  1,780, so read it as a direction, not a share). North America runs
  the other way, JAWS 72.5 to NVDA 15.6. [S20625]
- Mobile: 73.3 percent of respondents name iPhone, iPad or iPod as the
  primary mobile platform, Android 24.0. [S20625]
- The 2024 survey (survey 10) put JAWS at 40.5 and NVDA at 37.7;
  the swing back to JAWS is the survey's own finding, so a client who
  quotes old numbers gets the 2026 ones. [S8610][S20625]
- The survey is worldwide and 54 percent North American; the UAE
  mix is not published. The Middle East figure above is the nearest
  evidence. Tag [judgment] and ask the client for the audience's
  devices on the day.
- Rule: a reader pass is best on NVDA and Chrome on Windows (free) and
  VoiceOver and Safari on macOS and iPhone. JAWS (paid, a new licence
  needs the owner) matters when a contract names it, or when the
  client's audience is mostly North American or enterprise, where the
  survey puts it first. [S20625][S8611][S8612]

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
  to the control); `NVDA+space` toggles; `NVDA+F7` opens the elements
  list (guide 2026.3.2); a custom widget that needs focus mode should
  switch it automatically with the right role. [S8611][S20626]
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
- JAWS: a government or enterprise contract that lists it, or an
  audience the survey puts on JAWS (55 percent worldwide in 2026).
  Misfit: a small UAE brochure with a Middle East audience, where the
  region's NVDA lead makes the cost hard to justify. [S20625][judgment]
- Tree print plus keyboard pass: a daily check while building. Misfit:
  it does not replace a reader pass before launch.

## Quality gate

- Each template has a tree print and keyboard record; a reader pass is
  claimed only from a record naming reader, browser and result.
- No unnamed control or image in the tree print.
- Dialogs, forms and menus pass steps 4 to 8.
- Readers not run are listed in the handover.
