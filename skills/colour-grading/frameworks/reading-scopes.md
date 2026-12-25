# Reading scopes

Read when you judge a frame by its measures or must say why a shot
fails. Take scopes from the source frame or a lossless still, never
from a compressed screen grab. Whether motion looks right is for an
automated check (`viewer-or-check`).

## What each scope tells you

- **Waveform (luma)**: brightness across the frame, left to right.
  Read the floor, the ceiling, and where the face sits. A flat line at
  the top or bottom is clipping.
- **RGB parade**: the three channels side by side. A neutral object
  should show three bars at the same height; a taller red bar is a
  warm cast.
- **Vectorscope**: hue (angle) and saturation (distance). Skin gathers
  along one line between red and yellow, near 123 degrees on a standard
  scope [judgment]. A cluster off that line is a cast or a bad skin
  transform.
- **Histogram**: how many pixels at each level; good for banding
  (comb-like gaps after a big stretch) and for the clipped share.

## Scope level against legibility

The waveform and a pixel's percentage are encoded values: they
follow the transfer curve, not light [S36]. Legibility depends on
relative luminance, which first turns each encoded value back to
linear: for sRGB, linear = ((v + 0.055) / 1.055) to the power 2.4
above 0.04045, then L = 0.2126 R + 0.7152 G + 0.0722 B, and the ratio
is (L1 + 0.05) / (L2 + 0.05) [S37]. At least 4.5 to 1 for text, 3 to
1 for large text [S29].

Worked case, fictional: a white subtitle at 92 per cent over a sand
wall at 78 per cent. Fourteen points looks like a lot of separation.
In linear light the wall is 0.55 and the subtitle 0.82, so the
contrast is 1.41 to 1, and 1.45 to 1 on a gamma 2.4 screen
(arithmetic on [S37]). It fails 4.5 to 1 by a wide margin: the
scope was right about the signal and silent about legibility.

How far a shortcut misleads (white text, wall at the given encoded
level): 50 per cent gives 4.0 to 1 true and 2.0 by dividing the
codes; 60 per cent, 2.8 and 1.7; 70 per cent, 2.1 and 1.4. Dividing
codes understates the ratio by about a half in mid-greys, so it can
fail a caption that passes and, read as points of gap, it fools the
eye the other way. Convert before you divide, measure the brightest
patch under the text, and never pass a caption from the scope alone.
Video is BT.709, not sRGB; the two differ a little in the darks, so
treat the result as within 10 per cent [judgment].

## Coloured type

A pass that fails a pair has two cures: move the ground (the
colourist's) or change the type colour (the designer's). Method:

1. Compute the ratio for the type colour as set, by the method above
   (relative luminance of the brightest patch under the text).
2. Compute the ratio for white type and for black type on the same
   ground.
3. If the brand's type colour is close in luminance to the ground, the
   grade cannot rescue it without a visible plate: the ground would
   have to move several stops. Say so in one line to the designer,
   with both ratios, and propose the type colour or a plate as the
   designer's call.

Rule: the colourist never recolours type. Report the pair and the cure
on each side: what the ground can do, and what the type can do.

Worked case, invented: a gold line (201, 162, 76) over a warm graded
wall (176, 128, 84). Relative luminance 0.388 and 0.253, so the pair
reads 1.44 to 1. White type on that wall reads 3.46 to 1, black type
6.06 to 1. For gold to reach 4.5 to 1 the wall must fall to L 0.047,
about 2.4 stops down: a visible plate, not a grade. Reply: "Gold on
this wall is 1.44 to 1; white would be 3.46, black 6.06. The wall can
drop to 0.047 only with a plate. Designer's call: a darker gold or a
plate behind the line." The grade stays; the type is left alone.
Scripted arithmetic on [S37]; the sample colours are invented.

## Reading a vertical frame

A 9:16 frame has the subject nearer the middle and large flat areas
at the sides. Sample inside a box over the subject, not the whole
frame, or the background decides the reading. Record the box.

## Targets (starting points) [judgment]

- Floor: 2 to 5 per cent. Nothing flat at 0 unless a deliberate black.
- Ceiling: highlights up to 94 per cent; specular points may reach 100.
- Share clipped (at or above 98 per cent): at most 1 per cent of the
  frame, matching the 1 per cent EBU R 103 uses to call a gamut error
  [S2].
- Share crushed (at or below 2 per cent): at most 5 per cent, more
  only for a night shot.
- Neutrals: red, green and blue within 3 per cent of one another.
- Skin: on the line within 10 degrees; see skin-tone-range.md.

## Procedure for a bad shot

1. Waveform first: is it exposure? Fix floor and ceiling.
2. Parade second: is it balance? Fix on a neutral, else on the face.
3. Vectorscope third: is it saturation or the skin line?
4. Histogram last: is there a gap pattern (banding) or a spike
   (clipping)?
5. Re-read all four after each move; one move shifts the others. Done
   when all four agree with the targets.

## What scopes cannot tell you

Whether the colour is pleasing, whether the face looks waxy, whether
the whole film flows. Those need the phone-class emulation and the automated
checks (calibration-and-viewing).

## Failure modes

- Reading a screen grab: compression added blocks and shifted colour.
- Reading the whole frame when the subject is a small part.
- Trusting the average: a dark background hides a clipped face.
- Fixing a cast with saturation instead of balance.

## Settings of the vendor's scopes (Resolve 20, read 2026-12-14)

From the DaVinci Resolve 20 manual, chapter 127 [S13000]:

- The waveform and parade scales always show 10-bit full-range data,
  0 to 1023, whatever the project's Video/Data level is. Legal black is
  then 64 and legal white 940, not 0 and 1023. Convert before you
  compare with this pack's per-cent figures: per cent of range is
  (code - 64) / 876 on that scale. Code 940 is 100, 64 is 0, 20 is
  about -5 and 984 is about 105 (R 103's preferred limits [S13002]).
- Waveform modes: Y (luma), CbCr, RGB with R, G and B buttons, YRGB
  and YCbCr on the parade. Colorize shows channel colour. Extents draws
  an outline round every overshoot and undershoot: use it to find a
  single hot pixel that a thick trace hides.
- Show Reference Levels adds Low and High markers: set them to the
  delivery's floor and ceiling (for HDR, the peak the master carries).
- Vectorscope: ALL, Low, Mid and High range views; the Low and High
  Range sliders default to 0.30 and 0.70. Show 2X Zoom doubles the
  graph; Show Skin Tone Indicator draws the line at the traditional
  inphase angle, a guidepost for average skin hue, not a target.
- The Graticule and the trace brightness sliders change visibility
  only. Do not judge a "thin" trace as low saturation: raise the
  brightness first.

Rule: set the Reference Levels to the delivery spec before the first
read, and write the scale (10-bit full or legal per cent) in the pass.
Trap: reading 940 as "92 per cent" and calling a legal white clipped,
or reading 100 on a tool that uses 8-bit 255 as headroom you have.

## Choosing

- A dark or a high-key shot, face on screen: waveform in Y for level,
  vectorscope in Mid for skin. Not the parade: three channels hide the
  face.
- A neutral object in frame: parade with Colorize off, bars aligned.
  Not the vectorscope: a cast under 3 per cent barely moves it.
- A clipped sky: waveform Extents, then histogram. Not the average.
- A saturated brand colour: vectorscope with 2X zoom and the brand
  hue's angle. Not the picture: the monitor clips it before you see.
- Legibility of type: relative luminance of the patch (above). Not
  the scope.

Reopen if: the engine or edition changes the scale or defaults.
