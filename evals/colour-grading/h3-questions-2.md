# Questions: colour-grading, unit H3 (colour pipeline reference), part 2

Continuation of `h3-questions.md`: expert and selection questions.

### Q19 (expert)
Why does "just convert HDR to SDR" fail, and what does the test strip
show at 203 nits?

Expected answer: with no operator everything from 100 nits up becomes the
same white (255), so an HDR diffuse white of 203 nits clips with the sun.
At 203 nits the operators read: mobius 236, reinhard 225, hable 193,
gamma 177, linear 132 (run here, FFmpeg 6.1.1, peak 1000 nits) [S7013].
File: `library/h3/tonemap-operators.md`

### Q20 (expert)
Using the vendor descriptions, which operator is for colour accuracy and
which for detail, and what does the run show of hable at 10 nits?

Expected answer: mobius keeps contrast and colour for in-range material;
hable keeps dark and bright detail "at the cost of slightly darkening
everything" [S7013]; at 10 nits hable read 66 against 98 for clip and
mobius. File: `library/h3/tonemap-operators.md`

### Q21 (expert)
A colleague retags an 8-bit SDR file as PQ with a bitstream filter "to
make it HDR". What happens and what flags it?

Expected answer: only the claim in the header changes; the pixels stay
SDR, so players misrender. `colour-check.mjs tags` flags HDR tags on 8-bit
pixels (need 10-bit). Repair a missing tag only when you can prove the
pixels. File: `library/h3/container-tags.md`

### Q22 (expert)
Why does one 100-nit trim pass suffice in Dolby Vision, and when do you
add more?

Expected answer: it guides the conversion to SDR and the system derives
intermediate displays (for example 700 or 1200 nits) from it; add a pass
at another level such as 1000 for more guidance; shots with good
analysis need no trim [S7010]. Manual trims need a Dolby licence, which
needs the owner [S7011]. File:
`library/h3/dolby-vision-and-hdr-trims.md`

### Q23 (expert)
Dolby and Resolve's manual quote different minimum display specs. What
are they, and which do you follow?

Expected answer: Dolby Tier 1: at least 1000 nits, black at most 0.001
nits, contrast at least 1,000,000:1 [S7011]; Resolve: at least 1000 nits,
200,000:1, black 0.005, 99% of P3 [S7010]. Follow the stricter set.
File: `library/h3/dolby-vision-and-hdr-trims.md`

### Q24 (expert)
In the day-for-night run, why did setting C fail, and what is the
recommended start?

Expected answer: -3 stops, 50% saturation and blue gain 1.3 turned sand
to a neutral grey (61,60,60) and skin to grey-mauve. Start at -2.5 stops,
70% saturation, gains 0.88/1.00/1.18; sand keeps hue (sat 0.20) [S7023].
File: `library/h3/day-for-night.md`

### Q25 (expert)
Give McCamy's formula with its epicentre and one check value.

Expected answer: CCT = -449 n^3 + 3525 n^2 - 6823.3 n + 5520.33 with n =
(x - 0.3320) / (y - 0.1858) [S7026]; D65 (0.3127, 0.3290) gives 6505 K
(run here). File: `library/h3/chroma-and-illuminants.md`

### Q26 (expert)
Window daylight (6505 K) meets a tungsten bulb (2856 K). What is the gap
in mired and what do you do?

Expected answer: about 196 mired (154 against 350). Over about 60 mired,
balance on the face and let the room drift warm or cool, within 1000 to
1500 K [judgment]. File: `library/h3/chroma-and-illuminants.md`

### Q27 (expert)
How is a colour arc measured on a finished cut, and what counts as a
turn?

Expected answer: sample after the final grade with titles and end cards
off: `fps=2,scale=1:1:flags=area` gives one mean colour per sample, converted
to HSV; compare per beat with the plan; a turn is at least 30 degrees of
hue, 15 points of saturation or 30 points of value; a gap over 20
degrees from plan needs a reason [judgment]. File:
`library/h3/colour-scripts.md`

### Q28 (expert)
Why is a small "+0.25 blue saturation" selective move a weak tool for
a sky, and what protects skin?

Expected answer: run here it moved the sky only from 59 to 62 saturation
while the sea moved 85 to 93; selective ranges are weightings, so a visible
move needs a mask or `strength`; a yellow-only change left skin within one
point, but exclude skin from any push. File:
`library/h3/memory-colours.md`

### Q29 (expert)
How are the corners of a vignette measured in stops, and what is the limit
before it reads as an effect?

Expected answer: FFmpeg `vignette` at PI/6 on grey 128 gave a corner of 73,
1.7 stops down; PI/4 gave 33, 3.8 stops. Keep a quiet vignette at 0.5 to
1 stop; PI/6 is about the limit [judgment]. File:
`library/h3/relight-and-primaries.md`

### Q30 (expert)
What does a saturated shadow shift teach about `colorbalance`?

Expected answer: shadows move far with small numbers: -0.10 red and +0.10
blue turned grey 26 into (8,26,44), hue 210, saturation 82%; the recipe
for teal starts near -0.05 red, +0.01 green, +0.02 blue and gives hue 189
at saturation 43. File: `library/h3/looks-catalogue.md`

### Q31 (selection)
A UAE retailer has cinema-camera Log C clips, a creator's phone log clips
and a Blender render in one SDR film. Which pipeline and why not the
others?

Expected answer: scene-referred ACES (ACEScg render, ACEScct grade,
Rec. 709 output). Not display-referred: three sources need three
hand-made LUTs; not Resolve colour management alone: the render is easier
to prove in ACES; not phone-only Rec. 709: the cinema clips would clip
[S7010][S7003]. File: `library/h3/pipeline-for-a-source.md`

### Q32 (selection)
A clinic's HLG phone film must go to Instagram and a lobby screen of
unknown model. HDR10, Dolby Vision or SDR?

Expected answer: SDR now; HDR10 only when the screen is confirmed PQ at
600 nits or more and a second grade is approved. Not Dolby Vision: trims
licence, 1000 nit display and hardware are paid and need the owner. Not
HLG delivery: the platform re-encode decides what viewers get. File:
`library/h3/sahaab-hdr-or-sdr-decision.md`

### Q33 (selection)
Which tone-map operator for (a) a brand-colour-critical clinic film, (b)
a night street with detail in shadow and lights, (c) a client preview?

Expected answer: (a) mobius, with a hand trim; not hable (darkens), not
reinhard (less accurate at mid levels). (b) hable, brightened afterwards
if needed. (c) none or clip only to show the failure, never to deliver
[S7013]. File: `library/h3/tonemap-operators.md`

### Q34 (selection)
A Dubai market-walk shot in strong sun must read as night. Day for night,
reshoot or generate?

Expected answer: not day for night: hard shadows, a bright sky and crowd
light give it away. Reshoot, or generate with a night prompt and grade it.
Day for night suits slow product shots, plain backgrounds and clean
interiors with lighter setting A [S7023]. File:
`library/h3/day-for-night.md`

### Q35 (selection)
A brand film for gold-wrapped coffee: which look: teal and orange, bleach
bypass, faded or clean commercial?

Expected answer: clean commercial with a mild warm mid-tone move. Not teal
and orange: skin goes orange and gold turns green; not bleach bypass:
brand colour dulls; not faded: freshness needs clean blacks [S7024]. File:
`library/h3/looks-catalogue.md`

### Q36 (selection)
A mall LED wall and phones both show the same spot. One master or two?

Expected answer: two grades. A wall is judged on its own content with a
site test card, a lower maximum white, no big pure-white fields; outdoor
LED reaches about 5000 nits against a 100 nit reference [S7010]. Not a
phone master copied across. File: `library/h3/delivery-limits.md`

### Q37 (selection)
White title text on gold packaging in a video, and the printer needs the
gold. What do you do for each?

Expected answer: text: white on 212,175,55 is 2.10:1, a fail, so use dark
brown text or a 50% scrim, measured on the worst frame [S7028]. Print:
use the brand's CMYK or spot value, not a sample from the video frame
[S7021]. File: `library/h3/rimal-phone-launch-pipeline.md`
