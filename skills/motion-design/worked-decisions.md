# Worked decisions, one to six

Read when a situation is unclear, to see a senior call with the
junior alternative and why it is worse. Every case uses a fictional
client. Calls 7 to 12 are in
[worked-decisions-2.md](worked-decisions-2.md). `viewer-or-check`
marks a check that only a viewer can settle: blind model viewers
(`packages/viewer-av`); video-editing `inputs.md` defines it.
Numbers are starting points. [judgment]

## 1. A hook line for a vertical advert

**Situation.** Daleel Home Care, 9:16, 30 fps. The hook is "Is your AC
struggling in the heat?" (7 words), speech from frame 6. The brief says
"energetic".

**Junior.** Each word bounces in on the default spring (stiffness 100,
damping 10), stagger 3 frames.

**Senior.** Two lines in clipped boxes; each rises 77 px in 12 frames
on the standard decelerate curve, the second 3 frames after the first,
in frame at word start minus 2 (f4 and f7). Rest at f16 and f19.

**Why the junior is worse.** The default spring overshoots 16.3 per cent
and takes 27 frames to settle within 1 per cent, so the last word
(in at frame 4 + 18 = 22) is still moving at frame 49, and the
reading time (62 frames) starts there, not at frame 19 [S2]. Seven
words at 3 per second are a flicker. Energy comes from speed and
clarity here, not wobble.

**Evidence.** Burst: rest frames; hold against 62 frames; largest step
32 px against the 43 px limit.

## 2. A logo reveal under a no-distortion rule

**Situation.** Rimal Roastery's guidelines forbid stretching, squashing,
rotating or outlining the mark. The client asks for "something with
bounce".

**Junior.** Squash and stretch on landing, a small rotation settle.

**Senior.** Opacity 0 to 1 in 9 frames and uniform scale 96 to 100
per cent in 15 frames on the emphasized decelerate curve; hit frame
when scale reaches 99 per cent; sound lands there. Bounce is given to
the surrounding elements (the coffee bean shapes may squash; the mark
may not).

**Why the junior is worse.** It breaks the brand sheet in every frame
of the move; a guarded mark that is distorted is a hard gate on the
scoring sheet. The senior gives the client the feeling of life without
the breach, and says so.

**Evidence.** End frame against supplied artwork within 1 per cent;
the aspect ratio of the mark's box is constant in every sampled frame.

## 3. A chart that wants to look dramatic

**Situation.** Rimal Roastery wants to show repeat orders: 34 per cent
now against a target of 41. The designer proposes bars on an axis from
30 per cent so the gap looks large.

**Junior.** Axis starting at 30, bars grow with an overshoot.

**Senior.** Axis fixed at 0 to 100 for the whole animation. Bars 34 and
41 per cent grow together over 18 frames, same curve, no overshoot.
Labels count to their final strings. The gap is shown by a bracket
labelled "+7 points". Source line on screen.

**Why the junior is worse.** On a truncated axis the bars are 4 and 11
units long: a ratio of 2.75 for a true ratio of 1.21, so the picture
exaggerates the gap by a factor of 2.3. That is a misleading graph
[S41][S42] and a hard gate. The bracket gives the drama honestly.

**Evidence.** Bar length ratio on the last frame within 2 per cent of
41 to 34.

## 4. A walkthrough capture with a secret in it

**Situation.** Tharwa Advisory's portal capture for a 16:9 explainer
shows, in frame 140 of 300, a side panel with a real client's name and
tax number. Someone proposes a blur over the panel.

**Junior.** A box blur over the panel for the whole clip.

**Senior.** Rebuild the screens in code with demo data ("Sample Trading
LLC", "INV-1001", "AED 12,400.00") from a parity list of every label;
keep one captured hero moment only if recaptured from a demo
account. The client compares the rebuilt screens with the live portal
(the client's own approval).

**Why the junior is worse.** A blur is a mask over live pixels; one
frame where the blur moves or lags shows the data, and a flattened file
that holds a readable frame fails the piece whatever else is right.
Remove at the source. The rebuilt screen also zooms crisply.

**Evidence.** Every sampled frame read for names, numbers and
addresses; parity list complete; `held for machine check` for the live
comparison.

## 5. Steam over a cup

**Situation.** Rimal Roastery wants a 6-second loop of steam over its
cup on a 1:1 canvas.

**Junior.** Request a generated clip of a steaming cup.

**Senior.** Draw the steam in code: 24 soft sprites on seeded paths,
rising 180 px over 90 frames, screen blend at 30 per cent opacity over
the client's cup photograph, loop closed by matching the first and last
frames. Seeded randomness keeps every render the same [S8].

**Why the junior is worse.** The product would be a model's cup, not
the client's; the label and the cup shape would drift; and a paid call
is spent on a shot code can draw
([code-or-generation.md](code-or-generation.md)).
The cost of the second attempt and of any fault stays with the client.

**Evidence.** Loop closure score; two renders identical; cup pixels
equal the supplied photo outside the steam.

## 6. A bilingual title with Arabic leading

**Situation.** Sahaab Skin Clinic, 16:9, Arabic voice-over. Title:
"ماذا تتوقع في أول استشارة" ("What to expect at your first
consultation"), with the English line beneath.

**Junior.** Copy the English timing, mirror the positions, animate the
Arabic letter by letter for style.

**Senior.** Arabic leads: it enters from the right, sized by the guideline
ratio (video-editing `arabic-titles.md`), word by word, 3
frames apart, English following by 6. Hold: Arabic reading time is 0.3
+ 5 x 0.3 = 1.8 s (54 frames); English is 0.3 + 7 x 0.25 = 2.05 s (62
frames); the shared card holds the longer plus 0.5 s: 77 frames
(video-editing `arabic-titles.md`). No tracking animation and no
per-letter reveal.

**Why the junior is worse.** Per-letter motion breaks joined letters;
copied timing gives the Arabic reader a different reading time; mirror
without new timing leaves the stagger order wrong. The machine Arabic check and
reader panel confirm the lettering (`automated check`).

**Evidence.** Hold frames equal 77; stagger direction; rest frames.

## Choosing

Use the cases by the question you face, not by number: case 1 for a
hook line against speech; case 2 for a logo under a no-distortion
rule; case 3 for a chart that wants drama; case 4 for a capture that
may hold a secret; case 5 for a physical effect over a photograph;
case 6 for a bilingual title. Each case shows a senior call and the
junior one it replaces. A case is a precedent for the reasoning, not a
template for the numbers.
