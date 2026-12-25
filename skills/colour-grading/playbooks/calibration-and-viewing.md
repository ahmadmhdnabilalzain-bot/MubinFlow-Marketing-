# Playbook: measured checks in place of viewing

Read when a close call needs more than the scopes: a look, a skin
call or a delivery check. Nobody views the file. You have no display
and no person looks at the master; every screen question is answered
by a measure, run by an automated reader. Anything not measured reads
"unproved on a screen" and the pass says so.

## Trigger

A look decision, a skin call or a delivery check that one scope
cannot settle; or the pass says `viewer-or-check`.

## The measured checks

1. Scopes: waveform, vectorscope with the skin line, histogram and
   parade, read per hero shot (reading-scopes). Done when each
   hero shot has its readings in the pass.
2. Test patterns: run a grey ramp, a 100 per cent colour-bar set and
   a skin-tone patch through the same export path as the master.
   Done when the ramp shows no banding step and the bars land on
   their expected code values inside the tolerance table.
3. Delta E against references: sample the product, the brand colour
   and the skin patch from the master and compare each with its
   reference swatch in CIELAB (delta E 2000). Done when each result
   is under the line in measures-and-tolerances, or is listed with
   its reason [judgment: the line is ours, not a standard's].
4. Reference transfer: convert the test file with the BT.1886
   reference EOTF, the standard's stated reference for flat-panel
   HDTV studio work [S24]. Gamma 2.4 as its approximation is
   [unverified] on the page read.
5. Viewing environment: BT.2035 sets a reference viewing environment
   for judging HDTV programmes [S25]; its figures were not read
   (metadata page only) [unverified]. The measured stand-in is the
   sRGB or BT.709 emulation of a phone-class display: the master
   rendered at two peak levels (about 100 and about 600 nits) and
   the checks above re-run on each [judgment].

## The phone-class emulation (always)

1. Render the master through two display models: a phone-class
   panel at half and at full brightness, with a reflected-light
   offset for bright rooms (a stated lift to the blacks).
2. Measure, per model: skin still in its family (hue angle inside
   the skin line), whites not clipped, blacks not merged into one
   flat patch, caption contrast ratio at least 4.5 to 1, brand gold
   not drifting towards grey (chroma held above its floor).
3. Report in a fixed form: model, brightness, offset, one line per
   problem with timecode and the number.

## Bright light and glare: what a grade can and cannot do

Read when a client says "I can't see it at noon" or "make it
brighter". A screen's peak is fixed by the owner; a grade cannot
add light. Glare adds reflected light to every pixel, so the
screen's contrast is (peak + reflected) over (black + reflected)
[judgment]. BT.1886 builds the screen's black level into its curve
[S38]; glare is the same effect made worse.

Rule: the dark codes whose light falls under about a tenth of the
reflected light stop being separate. With reflected light at 10, 25
or 50 per cent of the screen's peak and a 2.2 curve, that is every
code below about 12, 19 or 26 per cent of range (arithmetic,
[judgment]). So:

1. Place what must be read (face, price, product) above the
   shadow line: keep the median at 40 to 55 per cent and put key
   detail over 30 per cent.
2. Do not lift the floor to compensate: it greys the black and
   costs the contrast the glare has not yet taken. Floor 2 to 5.
3. Separate subject from ground by 15 points or a clear hue step.
4. Dark ground with bright type beats a bright field; 7 to 1 on the
   headline in strong light [judgment].
5. Never push peaks past 94 per cent "to be brighter": the
   highlights clip, the screen does not brighten.

A grade cannot: raise nits, cut reflections, fix a sun angle. Ask
the media owner for peak and day or night levels (out-of-home pack); state
"unproved on screen" until a site check measures it.

## Claims seen on screen

A skin result, a clearer-skin look or any medical claim is not a
colour call. Apply the claim rule in
[keep the product true](keep-the-product-true.md): read
[media standards](../../compliance/media-content-standards.md),
neutralise the effect, note the open claim for the account manager.
The client's own claims signer (in the fixture, Dr Reem) remains the
client's release step, not a wait. Never settle it in the grade.

## Steps

1. State the claim you want checked (skin of person 3 in shot 4).
2. Pick the measure that answers it and run it on the master file,
   never on a screen recording.
3. Log the reading with the tool, the version and the date. Done
   when the log is in the pass.
4. If a reading disagrees with the scopes: re-read the tags and the
   conversion first, then re-run on a second extracted frame; never
   grade to one reading.

## Decision points

- A close call stays open after the measures: choose the safer
  grade, mark it "unproved on a screen", and say what would settle
  it.
- The client reviews on their own screen: their view is a taste
  note, not a fault, until a measure agrees (client-review-session).

## Failure modes

- Judging by a reading taken from a screen recording.
- Skipping the test patterns, so a banding fault goes unseen.
- Treating a delta E from an untagged file as proof.

## Effort

A few minutes of compute per master; the test patterns once per
export preset.

## Worked example (fixture)

Rimal Roastery: the phone-class model at full brightness with the
bright-room offset shows the crema patch at delta E 4.1 from its
reference and the floor at 6 per cent at 0:04. The fix lowers the
floor to 3; the re-run reads delta E 1.8.

## Choosing

- No calibrated display in the loop: the measured checks (scopes, test
  patterns, delta E) and the phone-class emulation at two brightnesses.
  Not an eye judgment.
- A grade for phones in sun: the glare section; lift the mids and
  protect the face, within the limits. Not a brighter master.
- A client's own screen shows a difference: a taste note until a
  measure agrees (client-review-session.md). Not a fault.
- A close call after the measures: the safer grade, marked "unproved on
  a screen". Not a claim.
- A reference display the client owns (hardware that can be profiled):
  see the probes-and-profiling file in library/m8. Not a purchase;
  any spend goes to the owner.

Traps: judging on one brightness; trusting a grab; treating CRI as a
television figure.

Reopen if: the delivery screens change, or a standard's page that was
not read is read.
