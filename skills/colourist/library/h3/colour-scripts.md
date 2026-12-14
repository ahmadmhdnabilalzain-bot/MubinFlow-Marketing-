# Colour scripts: planning and proving a colour arc across a film

Verified: 2026-12-14

When you need X, read from the line of Y:
- How to plan colour by story beat: "The plan".
- How to measure the arc of a finished cut: "The strip".
- How much change reads as an arc, and how much is drift: "Numbers".
- Which approach fits which film: "Choosing".

## When to use

Use for a film of three or more scenes or beats (a brand story, a
campaign film, a series of episodes) where colour should carry the
story, and for series consistency
(`../../playbooks/prove-consistency.md`). A single social clip needs a
hook-frame palette instead (`../../playbooks/hook-and-cover-frame.md`).

## The plan

A colour script is a one-line-per-beat plan of the film's colour:
for each beat, a dominant hue, a saturation level, a value level, and
the emotion or fact it carries. It is a craft convention from
animation and film design; no standard defines its format, and the
numbers below are working rules [judgment].

Plan template, one row per beat:
- Beat name and time range.
- Dominant hue (degrees, HSV), saturation (%), value (%).
- Accent: the brand colour or product colour and where it appears.
- Light: time of day, source (`day-for-night.md`).
- Intent: one sentence (calm, tension, release, trust).

Rules [judgment]:
- Limit to three hue families for a short film; one is the brand's.
- Change of hue between acts of at least 30 degrees, or a change of
  saturation of at least 15 points, if the viewer is to feel a turn.
- Within one scene keep the mean hue inside 15 degrees from shot to
  shot (that is a match, `../../playbooks/match-shots.md`).
- Tie the arc to the story, not to the clock: a film that gets cooler
  for no reason reads as a mismatch.

Start: write the script from the beat sheet before the grade starts;
agree it with the client at the look approval
(`../../playbooks/client-review-session.md`). Depart when: the film is
a montage of unconnected products; then colour per product, not per
beat.

## The strip

Measure the finished cut. Run here (FFmpeg 6.1.1, Python 3.13) on a
four-colour test clip of one second a colour, at two samples per
second (so two samples a colour):

    ffmpeg -i cut.mp4 -vf "fps=2,scale=1:1:flags=area,format=rgb24" \
      -f rawvideo strip.raw

Each pixel of that output is the mean colour of one sample; read the
bytes three at a time and convert to HSV. The test clip gave, in
order: 35 deg, 59%, 91% (warm gold); 27 deg, 69%, 82% (orange); 210
deg, 50%, 50% (blue); 220 deg, 60%, 31% (night blue). The break from
27 to 210 degrees is 183 degrees; by the rule above, a clear turn. A
tile filter (`tile=40x1` after the scale) writes the same samples as a
colour strip image for the review pack.

Rules:
- Sample after the final grade and the titles are off.
- A mean colour is blind to a single accent: check the accent
  separately with the product colour tolerance
  (`../../playbooks/keep-the-product-true.md`).
- Plot the planned and the measured hue per beat; a gap over 20
  degrees needs a reason in the pass [judgment].

Trap: sampling a film that carries large flat title cards or a white
logo end card; they drag mean saturation down. Exclude them.

## Numbers for a UAE film

- A Ramadan evening film often moves from day neutral through golden
  warmth to the warmth of iftar light; the arc is warm to warmer, so
  the turn is carried by value and saturation, not by hue [judgment].
- A brand with a strong colour (a deep green or a gold) can anchor: the
  anchor hue stays on the product and in one background element per
  beat, never in skin.
- Arabic-first and English versions share one plan; titles differ in
  size and not in colour (`../../frameworks/arabic-and-bilingual.md`).

## Choosing

- A 60-to-90 second brand story with a clear problem and relief: write
  a plan, use the strip to prove the turn. Fits.
- A series of ten episodes: one plan per episode with a series anchor;
  prove across episodes with the same strip method.
- A 6-second cutdown: no script; match the hook frame
  (`../../playbooks/hook-and-cover-frame.md`).
- A film cut from generated clips of uneven colour: do the script after
  matching shots (`../../playbooks/grade-generated-footage.md`), or
  the arc is only noise.
- Not suited: a plan with more than four hue families; a measured
  arc never compared with the plan.
