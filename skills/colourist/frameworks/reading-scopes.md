# Reading scopes

Read when you judge a frame by its measures or must say why a shot
fails. Take scopes from the source frame or a lossless still, never
from a compressed screen grab. Whether motion looks right is for a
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
