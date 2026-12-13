# Scenarios

Test tasks for an agent holding only the motion-design pack. Every
client is fictional. Scenarios 6 to 11 are in `scenarios-2.md`. Each
gives its full input. Numbers on screen, reading times, safe zones and
frame counts in the answer must be derivable from the input and the
pack; where an input is missing the answer says so.

## Scenario 1: a motion specification from a script

Task: write the motion specification for the piece below, with the
header, tokens, one row per event, reasons and the lint.

Client: Rimal Roastery (fictional), 15-second vertical advert, English,
for a short-form feed. Canvas 1080 x 1920, 30 fps, 450 frames.

Brand sheet:
- Palette: roast brown `#3B2418`, cream `#F5ECDD`, copper `#C8742B`.
- Type: Rimal Serif for headlines, Rimal Sans for support (supplied).
- Logo: one lockup file, 600 x 180 px. Never stretched, squashed,
  rotated or outlined; clear space equals the height of its first
  letter; minimum width 240 px.
- Motion level: 3, "warm, quick, never bouncy".

Destination sheet (for this task): safe margins top 250 px, bottom
380 px, sides 60 px.

Timed transcript (frames at 30 fps):
- f6 to f60: "Fresh coffee shouldn't wait."
- f75 to f120: "We roast on Monday"
- f126 to f180: "and ship on Tuesday."
- f195 to f255: "Subscribe and save the next cup."
- f285 to f340: "Order at rimalroastery.example"
- End card holds from f390 to f450.

Assets: a full-bleed bag-and-cup photograph (1620 x 2880), the logo
lockup, a courier-handover photograph.

## Scenario 2: a render with three planted faults

Task: review the render data below against the specification and write
the feedback notes. Say which items you cannot judge.

Specification (Daleel Home Care, 9:16, 1080 x 1920, 30 fps, 360
frames):
- E04 f84 to f90: hook lines fade out; E02, E03 enter at f4 and f7 and
  rest at f16 and f19. The hook has 7 English words.
- E16 f268 to f282: "Book on WhatsApp" button, 760 px wide, scale 0 to
  100 per cent, spring stiffness 200, damping 20, 14 frames. Safe side
  margin 120 px.
- E10 to E13 f197 to f209: two chips, 24 px rise, 9 frames, 3 frames
  apart.

Render data supplied:
- File data: 24 fps, 288 frames, 1080 x 1920, yuv420p.
- Difference series (selected): d = 0.0000 at f192, f197, f202, f207;
  d between 0.014 and 0.021 elsewhere in f185 to f215.
- Burst, hook: lines begin to leave at f60; line 1 rest frame f16.
- Burst, button: width in px per frame from f268: 0, 38, 132, 259, 396,
  529, 646, 740, 809, 855, 878, 884, 876, 860, 839, 817, 795, 777, 762,
  751, 744, 741, 740, 741 ... (it settles near 760 after f295).
- A planned hold: d = 0.0000 for f330 to f360 on the end card.
- The designer asks: "Does it feel smooth and friendly?"

## Scenario 3: a data animation that misleads

Task: review the chart specification, say what must change and why, and
answer the client's request.

Client: Rimal Roastery. Slide of a 12-second explainer: "Repeat orders".
Spec as drafted:
- Two bars: now 34 per cent, target 41 per cent.
- Axis labelled 30 to 45 per cent; the axis rescales from 0 to 100 to
  30 to 45 during the bar grow, f20 to f40.
- Bars grow with a spring (stiffness 100, damping 10).
- A counter shows "34%" counting from 0, then overshoots to 37 and
  settles on 34; the label is held for 20 frames.
- No source line. A pie of subscription share (18 per cent) is drawn
  in 3D tilt beside it.
The founder writes: "Make the gap look big, it's our goal slide."

## Scenario 4: a walkthrough with a secret on screen

Task: decide what happens to the capture and write the plan.

Client: Tharwa Advisory. A 16:9 explainer uses a 30-second screen
capture of its client portal (30 fps, 1080p). Sampled frames show:
- f60: a sidebar listing "Orchid Marine Supplies LLC" and
  "TRN 123456789012345" (a client's name and tax number, both
  fictional here and treated as real).
- f140 to f170: a chat panel with a staff member's mobile number.
- f200: a loading spinner for 4 seconds before the report appears.
The copy says "your report in seconds". The partner says: "Blur the
sidebar and chat; we publish tomorrow morning."

## Scenario 5: a bilingual piece

Task: write the motion plan for the title cards and end card.

Client: Sahaab Skin Clinic. 16:9 explainer, 40 seconds, Arabic
voice-over, English subtitles in the lower third. Title card text:
"ماذا تتوقع في أول استشارة" with the English line "What to expect at
your first consultation". End card text: "احجز موعدك" ("Book your
appointment") and "sahaab.example". Brand sheet: motion level 1; the
client's medical director signs off every claim; before-and-after imagery is not
used. The designer proposes per-letter reveals for the Arabic title
"to look premium", the same timing as English, and a looping
sparkle on the logo.
