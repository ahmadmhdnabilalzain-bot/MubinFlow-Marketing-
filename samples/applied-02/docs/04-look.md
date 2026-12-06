# 04 The look

## Palette (brand guidelines, signed off v1) and derived tones

| Role | Hex | Use in this piece |
|---|---|---|
| Burnt orange | C8682F | the bag, the pill, S3 ground, lit dots |
| Roast black | 1B1613 | text on cream and orange, S2, S5 grounds |
| Cream | F5EEE3 | wall, label, text on black |
| Leaf green | 3C6E47 | not used (subscription items only, per guidelines) |

Derived tones (hue within 8 degrees of the base, 12 to 20 points of lightness
apart; `depth-and-richness.md`, move 3): orange shadow 9C4A1E, orange light
E5935A, glow F2B58A, black lift 2A2420 and 3A312B, cream shadow D9CDBB, cream
warm F9E6CF, floor 3A2A20 and 21170F. Proportion over the piece, by frame
area: cream and light about 30 per cent, black and dark brown about 45,
orange about 25. The guideline proportion is 60 cream, 30 black, 10
orange or green; this piece leans darker and warmer to make the orange
ground and the glow work. Deviation recorded; it keeps the guideline
"orange is the largest colour on every bag".

## Contrast checks (relative luminance, `colour-accessibility.md`)

| Pair | Ratio | Rule | Used for |
|---|---|---|---|
| black on cream | 15.56 | any size | hook line 1, door lines |
| orange-shadow 9C4A1E on cream | 5.34 | 4.5 | hook line 2 "this week." |
| cream on black | 15.56 | any size | S2 and S5 text |
| black on orange | 4.68 | 4.5 | S3 numerals and label, pill label |
| orange-light E5935A on black | 7.39 | 4.5 | not used for text |
| cream on orange | 3.33 | large text only | not used for text |
| orange on cream | 3.33 | large text only | not used |

Orange text under 24 px is banned; none is used. Worst-pixel contrast
behind every rendered text, measured on the lossless render, is in
`out/measurements.json` (`text`).

## Type (brand guidelines; one family pair, both open licence)

IBM Plex Sans 700 and 400 for Latin; IBM Plex Sans Arabic 700 and 400 for
Arabic; Western digits set in Plex Sans in both files. No tracking on Arabic.
Latin wordmark tracked 0.125 em on the lockup only (the guidelines give a
geometric sans; letter-spaced caps are the stand-in).

Arabic against Latin: the guidelines say "about 6 per cent larger" and ask
to re-measure if the font changes. Measured here, with the loaded fonts
(`tools/type-ratio.cjs`): the ink height of a joined Arabic body
("سسسس", bold, 200 px) is 120 px; the Latin x-height ("xzvwo") is 109 px;
ratio 1.10. This piece uses 1.10 (`AR_RATIO`). The method and the result are
for the creative director to adopt or correct; the guideline's 1.06 is not
copied. Line pitch for display lines: 1.1 Latin and 1.3 Arabic (tighter
than the body line heights 1.4 and 1.7, which are kept for the title
sheet's small lines); no clipping because the mask boxes carry the pitch.

Sizes as a share of the 1920 px frame height (bands in `type-led-pieces.md`):

| Level | px | Share | Band |
|---|---|---|---|
| Hook (T01) | 134 (Arabic 147) | 7.0 (7.7) | 7 to 10 |
| Numeral (T03) | 268 | 14.0 | hero word 10 to 14 (type as image) |
| Door line (T05) | 110 (Arabic 121) | 5.7 (6.3) | hero line 4.5 to 6.5 |
| Day label (T02) | 96 (Arabic 106) | 5.0 (5.5) | hero line 4.5 to 6.5 |
| Place (T04) | 65 (Arabic 72) | 3.4 (3.7) | support 2.8 to 3.6 |
| Address (T07) | 56 | 2.9 | support 2.8 to 3.6 |
| Wordmark (T06) | 72 and logotype 187 | 3.8 | brand lockup |
| Terms (T08) | 44 (Arabic 48) | 2.3 | floor 44 px |

At most three levels share a frame (S2: numeral, day label, place line;
S5: logotype, wordmark, address, terms: four, where the lockup counts as
one mark). Adjacent levels differ by 1.5 times or more, except day label
to door line, which never share a frame. Arabic at 147 px lands at 7.7 per
cent: inside the band.

## Depth and light

One key light, top left, about 35 degrees, for every object. Layers:
far (wall, sky, ground gradient; depth 0.3), mid (window light, shelf,
skyline, door, heap; 0.6), hero (bag, ring, door scene; 1.0), foreground
(blurred beans, motes; 1.4). Each hero object has three tones (base,
shadow, light), a contact shadow (blur about 6 per cent of width, 45 to
50 per cent), a cast shadow to the right, a specular spot on the upper
left and a rim on the shadow side. Beans carry a highlight and a crease
and an ambient shadow. Grain 4.5 per cent overlay, renewed every second
frame; vignette 14 per cent at the corners. At most three kinds of effect
per frame (light, grain, push). Floor to the bottom edge with the horizon
near 67 per cent of the height (S1, S4), a road in S3, bean floors in S2
and S5. The bottom 20 per cent is graded to a dark ground so the platform's
white text holds (`vertical-composition.md`).

## Motion rules

See 05: one curve family (enter, exit, move, linear), no overshoot, in 9
frames, out 6, stagger 6, cuts on the beat, text pixel-still while it is
read, ambient motion on ground and hero only, nothing frozen past 2 frames.
