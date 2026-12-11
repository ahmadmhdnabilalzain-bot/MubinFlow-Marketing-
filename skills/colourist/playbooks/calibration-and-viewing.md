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

## Claims seen on screen

A skin result, a clearer-skin look or any medical claim is not a
colour call. Send it to the client's named claims signer (in the
fixture, Dr Reem) through the Creative Director, with `compliance`
copied; never settle it in the grade.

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
