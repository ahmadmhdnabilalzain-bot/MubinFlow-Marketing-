# Accessibility rows for the reviewer

Read before a design or film verdict. These rows sit beside contrast
and captions, which are in
[words](words-on-screen-and-captions.md). They come from WCAG 2.2
[S1], used as a benchmark: a social post is not a web page the client
controls, so you never write "WCAG compliant". You write which row
passed, with the evidence. Shared method: the
[video-production](../../video-production/SKILL.md) accessibility file.

## What a senior does, in order
1. Run the five rows below on each export, then on the film.
2. Mark each `pass`, `fail`, `not applicable: <reason>` or
   `not checked: <input>`; never leave one blank.
3. A fail is a `return` when a person who cannot see, hear or bear
   the motion loses the offer, price, date or call to action. A fail
   on decoration is a note.
4. Say who cures it: designer (layout, colour, alt text), film editor
   (motion, captions), copywriter (the words of the alt text).

## Row 1: alt text
- Every image that carries meaning has alt text; a pure ornament has
  none [S27]. The text says what matters for the message in one or
  two sentences, not "image of". [judgment]
- Where a post is in two languages, alt text exists in both.
  Arabic alt text is read by the Arabic editor.
- Text inside the picture (an offer on a banner) is repeated in the
  caption or alt text, because a screen reader cannot read pixels.
- Platform limits (Instagram alt text field; a 125 character guide
  for TikTok) sit in `video-production` accessibility; confirm the
  current field in the platform before you fail a long one.
- Evidence: the alt text string, per export id. The design tool or
  the post draft shows it; a missing field is
  `not checked: post draft`.

## Row 2: no meaning by colour alone
- Test: turn the piece grey (the viewer's frames in greyscale, or the
  tool's greyscale preview). Does a sale, a warning, a chart series,
  a stock level or a pass/fail still read? [S28]
- Fails: red price against green, a chart with series told apart by
  hue only, a "limited" tag that is only a different tint, a map with
  colour-only zones. Cure: a word, shape, icon or pattern as well.
- Icons and chart marks that carry meaning need 3 to 1 against the
  background [S32]; measure it as you measure text.
- Gulf note: green and red carry meaning in some finance and health
  layouts; they never carry it alone.

## Row 3: reduced motion and safe motion
- Flash: nothing flashes more than three times in any second [S1];
  this stays in the film checklist. Run the `platform re-encode flash
  test` on the platform's own processed file (a private test
  upload), not a conversion you made: the general-flash and the
  red-flash tests, counting flashes in any one-second window with
  `scripts/flash-window.mjs <fps> <frames...>`; over three fails.
  The thresholds and test method are in the colourist pack file
  `frameworks/photosensitivity-flash-tests.md` (plain text).
  No test upload possible: `not checked: platform re-encode`, hold
  ([audit a film](../playbooks/audit-finished-film.md)).
- Moving content that starts by itself and lasts more than five
  seconds in a web or app placement needs a pause, stop or hide
  control [S30]. A looping banner on the client's own site is the
  usual case; a feed video is the platform's player.
- On the client's own page or an HTML ad, motion triggered by a tap or
  scroll must respect the user's reduced-motion setting [S29]
  (Level AAA, so a stretch goal, not a floor [judgment]). Ask the web
  developer's spec for the setting; you cannot see the setting from a
  still or a video export, so write `not checked: reduced-motion
  variant` and name the owner.
- Fast zooms, spins and shake on text are a note on a film and a fail
  when the viewer says they cover the offer. [judgment]

## Row 4: reading order
- Visual reading order equals the order a screen reader or keyboard
  user gets [S31][S33]. For a still, the order is the alt text and the
  caption; for a web page or HTML email it is the document order.
- Arabic pages are right to left: the first item sits on the right and
  the order runs right to left, with Latin brand names and digits
  inside the line in the right order
  ([words](words-on-screen-and-captions.md)).
- Fails: a price read before its product; a disclaimer first in code
  but last on screen; a carousel whose slides depend on a swipe the
  caption never mentions.
- Evidence: the design tool's layer or reading-order list, or the
  HTML's order. A flattened export has none: `not checked: layer
  order`, owner designer.

## Row 5: legible at phone size
- Body text is legible on a phone at arm's length; the smallest line
  is read on the 360 px export, not the master. Say the type size in
  points on that export. A legal line too small to read at 360 px
  fails whatever its contrast.

## Tools and how this agent gets the same result
- A contrast checker (a colour-pair calculator): the host's measure
  gives the ratio; if absent, `not checked: contrast`.
- A screen reader (VoiceOver, TalkBack, NVDA): not used. The
  automated accessibility walk reads the accessibility tree in
  Chromium (name, role, order, keyboard operation); it is not a
  person using one, and the result never says so.
- Greyscale preview in the design tool: the designer exports it on
  request; the frames viewer can be asked in greyscale only through the
  host, otherwise hold.

## Common failures and how to catch them
- Alt text that repeats the caption word for word: compare strings.
- An export with the right contrast on the master and a washed-out
  crop at 360 px: measure on each export.
- A sale told by red alone: the grey test catches it.
- A reviewer who passes accessibility from the designer's note:
  evidence is a number, a string or a place, never a note.

## Worked example
Sahaab Skin Clinic, a carousel of five slides on a laser course.
Slide 3 shows "Day 1 / Day 7 / Day 30" as three coloured dots, with
only the tint telling them apart; slide 5 has the price in the picture
and no alt text. Row 2 fails on slide 3 (add the words under each
dot). Row 1 fails on slide 5 (alt text carries the price string from
the claims log). Verdict `return`, owner designer; the copywriter
supplies the alt text, both languages, the Arabic editor reads the
Arabic. The medical claims are a separate row (see
[regulator rows](../checklists/regulator-rows.md)).

## Numbers behind each row (WCAG 2.2 pages read 2026-12-14)

- Text contrast: 4.5 to 1, large text 3 to 1; a logotype and incidental
  text (decoration, part of a busy picture) have no requirement
  [S13809]. So a logo on a photograph is not a contrast fail; the
  tagline beside it is.
- Icons, chart marks, input borders and focus states: 3 to 1 against
  the adjacent colour [S13804]. A pale grey outline on white fails
  the field though the label passes.
- Colour alone: the criterion covers conveying information,
  prompting an action and telling elements apart [S13805].
  A required field marked only by a red label fails; a red label
  plus an asterisk and the word "required" passes.
- Flash: three in any one second, or below the general and red flash
  thresholds [S13806]. The rule applies to everything on the page,
  not to the part you were asked about.
- Moving content: starts by itself, lasts over five seconds and sits
  beside other content: a control to pause, stop or hide [S13807].
- Reading order: a correct sequence must be available in code, not
  only on screen [S13808]. Absolute positioning or flex `order` can
  make the screen right and the sequence wrong.
- Text spacing: no loss of content when line height is 1.5, paragraph
  spacing 2, letter spacing 0.12 and word spacing 0.16 times the font
  size; a script that does not use a property may skip it [S13810].
  Arabic does not take letter spacing (it breaks the joins), so test
  Arabic on line height and word spacing only; the text must not be
  clipped when the line grows.
- Reflow: no two-way scroll at 320 CSS pixels wide, which is a
  1280-wide viewport at 400 per cent zoom [S13811]. Fixed-width
  banners and tables fail it; a data table may be excepted.
- Touch targets: 24 by 24 CSS pixels, or smaller with spacing so a
  24-pixel circle on each does not touch another; inline links in a
  sentence are excepted [S13803]. This is the floor; the thumb sizes
  agencies design to are larger.

## What a checklist misses

- A pass on the master that fails on the export (the crop moved the
  text onto a lighter part of the photo): sample the pixels on the
  export, at the text's own position, not the brand colours.
- Contrast of text over video: the worst frame sets the ratio, not
  the first frame. Measure the brightest frame under the text.
- Alt text that is true and useless ("woman smiling"): the test is
  whether someone who cannot see the picture could still make the
  decision the picture serves.
- Reading order of an Arabic carousel: slide order left to right in
  the tool, right to left for the reader. Ask which is first.

## Choosing

- A social still or reel for a client's feed: rows 1, 2, 3 and 5; the
  platform controls the player, so skip pause controls.
  Near alternative, a full WCAG pass: it needs code you do not see.
- The client's own landing page or HTML email: all rows plus reflow,
  text spacing and target size, measured in a browser, because the
  page is theirs to fix.
- A paid banner with one fixed size: contrast, colour alone, flash and
  alt text only; reflow and target size do not apply to an image ad.
- A film with burned-in offer text: captions rows and worst-frame
  contrast first; reading order is moot.

Trap: writing "meets WCAG" on any of these; the claim is the rows
passed, with the number or string seen.
