# The motion specification

Verified: 2026-12-14

Read when writing the document that turns a script, a brand sheet and
a destination into motion. It is the agent's main output: one row per
event, in numbers, so that a code renderer, After Effects, Motion,
Fusion or a Lottie file can carry it out, with the reason for each
decision. The title sheet for text content stays at home in
video-editing `artifacts-look-and-titles.md`; this document sits
above it and refers to its rows.

## Inputs before writing

1. The script with a timed transcript (video-editing `inputs.md`,
   input 1), or a stated duration if there is no speech.
2. The brand sheet: palette hex values, type, logo files and
   guardrails (distortion, clear space, minimum size), motion
   principles from the creative director.
3. The destination: ratio, size, frame rate, safe zone and length
   (platform-specs). One spec per ratio; languages are variants. A
   piece drawn in code has no recorded rate: choose it by the reasons in
   platform-specs `encoding-settings.md` (30 fps is the social default);
   keyframe interval is that file's too.
4. The assets: photos, footage, product shots, screens, with sizes.
5. The brief's feel in plain words, translated into tokens below.

If an input is missing, say which, mark the rows that depend on it
`not checked: <input>`, and ask for it. Never invent a hex value or a
timing that the transcript should give.

## Header

```
piece:   daleel-ac-same-day        client: Daleel Home Care (fixture)
canvas:  1080x1920  30 fps  360 frames (12.0 s)  lang en  dir ltr
dest:    vertical short-form feed; safe zone from platform-specs
level:   3 lively (restraint.md)  no vocabulary above it
tokens:  dur.s 6  dur.m 9  dur.l 12  stagger 3  dist.m 24
         ease.enter (0,0,0,1)  ease.exit (0.3,0,1,1)
         ease.move (0.2,0,0,1)  spring.snappy k200 c20
guard:   logo never stretched or recoloured; clear space 0.5 x height
reading: English 0.3 s + 0.25 s per word (video-editing rule)
```

## The row

One event per line. Fields in order:

`id  in-out  layer  property  from>to  curve`

- `id`: E01, E02 and so on, in order of `in`.
- `in-out`: frame numbers, whole, `out` greater than `in`. The
  first frame is 0. For a hold, the event ends at its last moving
  frame; the hold is stated in the beat line.
- `layer`: the name of the thing, matching the title sheet and the
  asset list.
- `property`: one of position `x`, `y`; `scale`; `rotation`;
  `opacity`; `blur`; `mask`; `colour`; `value` (a counter).
- `from>to`: with units: px at the canvas size, per cent, degrees,
  0 to 1, or a hex value.
- `curve`: a token or numbers: `ease.enter`, `linear`, a bezier, or
  `spring k200 c20 d14` (stiffness, damping, length in frames).

Every row has a reason in the list that follows the table, keyed by
id: the beat's job, why this curve and length, and the check that
proves it. A row without a reason is a guess.

## A worked specification

Daleel Home Care, "Same-day AC service", 9:16, 30 fps. Timed transcript:
"Is your AC struggling in the heat?" begins frame 6; "Daleel Home Care"
begins 99; "Same-day AC service" 150; "in Abu Dhabi and Al Ain" 195;
"Book on WhatsApp" 270.

```
E01 0-360   photo    scale     100>104 %     linear
E02 4-16    hook.1   y         77>0 px       ease.enter
E03 7-19    hook.2   y         77>0 px       ease.enter
E04 84-90   hook.*   opacity   1>0           linear
E05 84-90   hook.*   y         0>-12 px      ease.exit
E06 97-106  logo     opacity   0>1           linear
E07 97-112  logo     scale     96>100 %      (0.05,0.7,0.1,1)
E08 148-154 claim    opacity   0>1           linear
E09 148-160 claim    y         24>0 px       ease.enter
E10 197-206 chip.1   y         24>0 px       ease.enter
E11 200-209 chip.2   y         24>0 px       ease.enter
E12 197-203 chip.1   opacity   0>1           linear
E13 200-206 chip.2   opacity   0>1           linear
E14 264-270 claim.*  opacity   1>0           linear
E15 268-274 cta      opacity   0>1           linear
E16 268-282 cta      scale     0>100 %       spring k200 c20 d14
E17 318-330 url      opacity   0>1           linear
E18 318-330 url      y         24>0 px       ease.enter
```

Beat lines: B1 0-90 lead hook; B2 90-148 lead logo (hit frame 110,
hold to 148); B3 148-270 lead claim then chips; B4 268-318 lead cta;
B5 318-360 end card, 42 frames held (1.4 s).

Reasons (selected):

- E02, E03: the hook is the lead of beat 1. In frame is word start 6
  minus 2 (the title sheet rule), the two lines stagger by 3 frames. The
  mask rise (the line comes up from a clipped box) is the house style;
  77 px is the line height. Check: largest step `77 x 0.41` = 32 px, under
  the 43 px unblurred limit (4 per cent of 1080 pixels wide).
- E04, E05: hook rests at frame 19. Seven words: reading time 0.3 + 7 x
  0.25 = 2.05 s = 62 frames, so exit at 81 or later; exit at 84 holds it
  65 frames.
- E07: the logo is guarded, so scale is uniform, 96 to 100 per cent,
  emphasized decelerate; 15 frames; the sound hit is placed on frame
  110 (99 per cent). Check the final frame against the artwork.
- E09: claim starts 2 frames before its first word (150 - 2 = 148).
  Four words, 39 frames reading time, rest at 160, holds to 264.
- E10 to E13: chips are one group (same direction, curve and length,
  3 frames apart). They are support until frame 209 and the claim
  stays still beneath.
- E16: spring `k200 c20`, 4.3 per cent overshoot, peak scale 1.043 on a
  760 px button is 793 px, leaving 143 px each side. Check against the
  safe-zone side margin in platform-specs.
- E01: the ground drifts 4 per cent over 12 s, under 1 per cent of
  width per second, so it never competes with a lead.

Checks from the spec alone (a lint the agent runs before sending):

1. Every `in` and `out` is a whole frame; `out` is above `in`; no
   `out` exceeds 360.
2. Every curve is a token or listed numbers; every unit present.
3. At most one lead moving per frame; overlap of text events at most
   8 frames.
4. Largest step per event within the limit
   ([principles-as-numbers.md](principles-as-numbers.md)).
5. Every text event's hold is at least its reading time.
6. Every spring's overshoot is computed and checked against the safe
   zone.
7. Totals: scenes minus overlaps equal the duration.
8. Every guardrail in the header is respected by name.

## Variants and the open list

- Arabic: new transcript times, `dir rtl`, reading time at 0.3 s plus
  0.3 s per word; stagger and mask rise mirror; the English rows are
  copied and re-timed, not scaled. The machine Arabic check and the reader panel
  confirm.
- Reduced motion: a variant where every slide becomes a fade of 6
  frames and the zoom stops; the rules for when it is needed are in
  video-production `accessibility.md`.
- Open list: each item the agent could not fix from its inputs, with
  who decides (client, designer, an automated check).

## Failure modes

- Feel words ("snappy", "premium") with no numbers.
- Durations in seconds, so a frame-rate change breaks the piece.
- A spec with no reasons: the next person cannot change one row
  without breaking another.
- Rows that disagree with the title sheet's text or timing.
- A spec that is a table of everything the tool can do, rather than
  what the piece needs.

## Choosing

- Full row-by-row specification: fits a hero piece, a piece with a
  second editor, or any piece where the render will be judged against
  numbers. Does not fit a single-element tweak: a one-line change
  note is enough.
- Specification before build: always for new work; after a build only
  as documentation of what was made, marked as such.
- One variant list (16:9, 9:16, 1:1; reduced motion; two languages):
  fits a campaign. Write the reduced variant in the first draft, not
  later ([reduced motion](reduced-motion-and-lottie-weight.md)).
- Units: frames at the piece's frame rate, never seconds only, so a
  checker and an editor read the same number; NN/g also advises a
  timeline spec in milliseconds, not frames, for a team that hands
  over to developers [S12513]. Use frames for film and ms for
  interface, and name which.

Traps: a spec with no easing named; a row with no end frame; a
variant that changes timing without a new row; a worked example copied
into a live brief.
