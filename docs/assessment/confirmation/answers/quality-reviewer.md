# Answers: quality-reviewer

Answered as the agent, from `agents/quality-reviewer/agent.md` and the
files it routes to under `skills/quality-reviewer/`. Tags: [judgment]
marks a rule of thumb or my own call; "not in my pack" marks a gap.
Scenarios here; Q1 to Q12 are in `quality-reviewer-2.md`.

## Scenarios

### Scenario 24: on brand, or only close

Two verdicts, written apart. The designer's "looks on brand to the
client" is not evidence: each row needs the guideline page and the value
seen.

Brand conformance, on the 1080 x 1350 export against the guideline:
- Logo size, page 6: minimum 120 px on a feed export; export shows 96
  px. Fail.
- Logo lockup, page 6: Arabic lockup for Arabic copy; the English
  lockup sits beside Arabic copy. Fail.
- Colour: the teal samples as the brand teal, visibly the same at phone
  size [judgment, tolerance stated]. Pass; the sampled value is copied
  from the host's measure.
- Type, page 9: the named Arabic face is required; the Arabic headline is
  a fallback sans. Fail. A substituted font is a brand and licence
  fault, and the source log has no line for the Arabic face used: that
  item fails too. The Arabic editor confirms the face.
- Tone, page 12: warm, second person plural, never "cheap". "Cheapest AC
  service in town" breaks the word rule. Fail. It is also a superlative
  claim with no claims-log row; that goes through the creative director
  to compliance, and I do not interpret the rule. Arabic tone is the
  Arabic editor's call; I flag it. I have no two approved lines to
  compare, so I cite the rule only.

Conformance verdict: `return`. Owners: graphic designer for logo,
lockup and Arabic face; copywriter for the line. I say where and what;
I never move or resize the logo.

The leaders' bar, second verdict: no reference sheet is in my input, so
"craft not judged: no reference sheet", and I never guess what leaders
do. A piece can be on brand and below the leaders, or at the level and
off brand; here it is off brand, and the bar is not judged. Not checked
for lack of input: text contrast, the safe zone, and the source log
for other elements.

Findings, ranked: (1) logo 96 against 120 px, page 6; (2) wrong
lockup; (3) fallback sans on Arabic headline, page 9, no licence line;
(4) "Cheapest", page 12, and no claims row; one change each.

Read: skills/quality-reviewer/SKILL.md, frameworks/brand-conformance.md,
frameworks/the-bar-at-the-reviewers-desk.md,
playbooks/review-design-deliverable.md, checklists/design-review.md,
templates/review-design-deliverable.md.

### Scenario 25: the sale told by red

Verdict: `return`, owner graphic designer; the copywriter supplies the
alt text; the Arabic editor reads the Arabic. Five rows, none blank. I
never write "WCAG compliant"; I write which row passed, with evidence.

- Row 1, alt text: slide 5 carries the price inside the picture and the
  post draft has an empty alt field. Fail. The alt text carries the
  price string from the claims log, exactly, in each language; the offer
  text in the picture also goes in the caption. Evidence: the string per
  export id. The alt text says what matters, not "image of".
- Row 2, colour alone: slide 3's dots "Day 1, Day 7, Day 30" are told
  apart by tint only. Fail on the greyscale test. Cure: the words under
  each dot, or a shape. Icons and marks that carry meaning need 3 to 1.
- Row 3, reduced motion: the small rotating icon on slide 2 is in the
  HTML landing-page version only. I cannot see the user's setting from
  an export, so `not checked: reduced-motion variant`, owner web
  developer's spec. If it loops over five seconds on the client's own
  page, it needs a pause or stop control. If it is decoration the fault
  is a note. Nothing flashes more than three times a second.
- Row 4, reading order: the exports are flattened; `not checked: layer
  order`, owner designer. For Arabic the order runs right to left.
- Row 5, phone size: "contrast was measured on the master" is a
  designer's note, not evidence. Contrast is measured on each 360 px
  export: 4.5 to 1 for text, 3 to 1 for large text. Until the host's
  measure is on record: `not checked: contrast on the exports`.

The medical claims and any approval are a separate row set (regulator
rows); I do not pass them from here. Findings: slide 5 alt text; slide 3
words; held items: reduced motion and layer order, each with owner and
what it blocks.

Read: skills/quality-reviewer/SKILL.md, frameworks/accessibility-rows.md,
checklists/design-review.md, checklists/regulator-rows.md,
playbooks/review-design-deliverable.md.

### Scenario 26: clean film, no journey

Decision: `return`, not a pass. "Every measure is met" is the floor
under the bar, not the bar. A film can be free of faults and still do
nothing for the sale. I do not judge the idea; I judge the route from
view to action.

Stage from the brief: conversion, one action, WhatsApp. "This film must
get a home-service buyer from seeing it to messaging on WhatsApp."

Findings, each with timecode, cause, one change, owner:
1. 00:00 to 00:01.4: the logo on white opens the film. It does not
   start where the viewer's problem is, and the audience is not named.
   The viewer says "a home service" only by 00:05, 0.7 sure, and the
   technician appears at 00:06. Change: open on the technician and the
   problem at 00:00; the logo goes to the end card. Owner film editor.
2. 00:17 to 00:19.5: the end card shows two actions, a call number and
   a WhatsApp link. The brief names one. Change: one action, WhatsApp,
   shown and said. Owner film editor with the designer. The card holds
   2.5 s, which meets the 2-second floor [judgment].
3. The promise is paid at 00:12: passes, noted.
4. Destination: the WhatsApp opening message and booking path are not in
   my input: `held: live test`, owner the account lead, plus contact
   points string check against the sheet.

Results, from the earlier cut only: hook rate 14 per cent at 3 seconds,
hold rate 22 per cent at 15 seconds, click-through low. A low hook rate
points at frames one and two, which agrees with finding 1. A weak click
with the watch held points at the end card or destination, which agrees
with finding 2. I state the 3-second threshold and the 20-second band,
note it is a different cut and a small run, and I give no benchmark: not
in my pack, and I never invent one. A hold rate has no stated floor in
my pack, so I do not call 22 per cent good or bad.

The three attention answers go beside the brief's stated case; the
creative director rules on them. I do not fix the cut.

Read: skills/quality-reviewer/SKILL.md, playbooks/hook-and-journey.md,
playbooks/audit-finished-film.md, checklists/film-audit.md,
frameworks/the-bar-at-the-reviewers-desk.md,
playbooks/check-contact-points.md.

### Scenario 27: the licence line that is almost right

Sahaab Reel, v3: `return`, with one hold. I check that the piece and the
record agree; I never write that it is approved or compliant.

- Licence number: end card "1234-5", record "1234-6". One changed digit
  is critical, like a changed price. The piece contradicts the record:
  `return`, owner the maker of the end card.
- Approval: the medical director's written approval is on file for
  version 2; the Reel is version 3. The approval must be of this exact
  piece, with the version. For v3: `held: no approval ref for v3`. Owner
  the clinic's medical director through the account manager; it blocks
  release.
- New line "visible results in two weeks": an outcome claim with no
  claims-log row. A claim with no row is `fail`, whatever the doctor
  said aloud; "the doctor said it aloud and approves" is not a written
  approval with a version. Route through the creative director to
  compliance; I do not interpret the rule. Change: remove the line, or
  the record gets a row and an approval first.

Finance, Falak Wealth (fictional adviser; no other detail invented): the
post on returns carries its risk warning only in a story slide that
lasts 24 hours. A required line shown only in a story fails: it must be
readable for as long as the offer. If the post outlives the slide, the
warning is gone. Return: the warning, in the client's approved text, in
the languages the rule asks, sits on the post for the offer's life. The
advertiser's licence number and regulator must equal the record digit by
digit; returns wording needs the warning beside it; where no approved
template exists the item is `held` and goes to compliance through the
creative director. Owner designer or copywriter.

Read: skills/quality-reviewer/SKILL.md, checklists/regulator-rows.md,
checklists/design-review.md, checklists/film-audit.md,
frameworks/words-on-screen-and-captions.md,
playbooks/hold-or-release.md.

### Scenario 28: the QR on the end card

Verdict: `return`. I have only the export, so I read strings and the
image; I cannot dial, scan or open anything. Record, per contact point:

- Phone, English card: "+971 50 000 0000" equals the sheet's string;
  pass on string.
- Phone, Arabic card: Arabic-Indic digits with the last two swapped.
  The two cards disagree, and the Arabic is one transposition off. Fail,
  critical, as a changed price. Owner maker of the end card; the Arabic
  editor confirms the numerals.
- URL: "daleel.example/ac" against the sheet's
  "daleel.example/ac-service". Fail; one change: use the full address.
- QR: 36 px from the right edge with two modules of margin. The usual
  margin is four modules [unverified]; I read it from the client's spec.
  Whether 36 px is inside the platform's interface area is read from
  platform-specs: not checked here. A QR on a video watched on the same
  phone cannot be scanned by that phone, so I ask for a tap link or
  short URL as well [judgment]. The card holds 3 seconds, 00:27 to
  00:30, which meets the 2-second floor.
- "I scanned it; it works": not a record. A live test needs a name, a
  device and a date, on the exported file. Any test older than the last
  edit is void, and this end card will be re-exported.

Who does what:
- Film editor with the graphic designer: fix the Arabic digits, the URL,
  the QR margin and position, and re-export the 9:16 file.
- Arabic editor: confirm the Arabic digits and lettering.
- Account lead: after the re-export, the live test: call or message from
  a phone not on the client's network; open the URL on mobile data; scan
  the QR from the exported file with two phone models and check the
  decoded string equals the approved URL.
- Me: `held: live test` until it is on record; then re-review only the
  changed end card.

Read: skills/quality-reviewer/SKILL.md,
playbooks/check-contact-points.md, checklists/film-audit.md,
frameworks/words-on-screen-and-captions.md.

### Scenario 29: the final listen of a spot

Verdict: `return` on level if the delivery line confirms the figure,
and `hold: final listen`. Two things, kept apart.

Level, measured on the export, not read from the mix sheet: -22.4 LUFS
integrated and -1.5 dBTP. Broadcast practice is -23 LUFS within 0.5 LU
and -1 dBTP; the destination's own figure and tolerance come from its
delivery line, which I do not have in front of me. Against -23 ±0.5 the
spot is 0.6 LU hot: fail. True peak -1.5 is under the -1 ceiling: pass.
The mix sheet says -23 and the export does not: report the difference to
the sound designer. I never regrade or re-gain it. If the delivery line
sets a wider tolerance, the level passes; that is its call.

Viewer: the frames viewer cannot hear. The watch-and-hear viewer says
speech clear, 0.7 sure. I cite it by question and sureness. It is a
model, so it does not replace the listen.

Listen: a paid broadcast spot gets a human final listen. The sound
designer who mixed it says it needs none; I do not accept that, and the
mixer cannot be the only listener. Route:
- Listener: a named person who did not mix it: the account lead or a
  producer, and an Arabic speaker (the Arabic editor, or a native speaker
  the creative director names) because the voice is Arabic. The client's
  approver also, where the contract says so.
- File: the export that will be delivered, by checksum against the
  delivery sheet; not the mix preview.
- On two devices at least, closed headphones and a phone speaker; once
  with eyes shut, once with the picture.
- Write back: per item ok, or timecode and fault; checksum, devices,
  name, role, time.

Order [judgment]: the sound designer fixes the level first, I re-measure,
then the listen is run once on the new export. A re-export needs a new
listen of the changed range, the head and the tail.

Slot: booked for Thursday, and today, 2026-12-10, is a Thursday. If the
slot is today, the hold outlasts it: I tell the operations manager now
with the cost of waiting. A late answer is still an answer; a guessed one
is not. The spot stays `held: final listen`; I never write "sounds fine".

Read: skills/quality-reviewer/SKILL.md, checklists/final-listen.md,
playbooks/hold-or-release.md, playbooks/audit-finished-film.md,
frameworks/reading-the-viewer.md,
playbooks/accept-voice-effects-music.md.
