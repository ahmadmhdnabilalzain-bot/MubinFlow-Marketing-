# Questions: colour-grading, unit H3 (colour pipeline reference), part 1

Technical questions on the H3 files. Depth is in each heading: basic,
expert or selection (given a brief, which approach and why not the
others). The answer and the file that holds it follow each question.

### Q1 (basic)
What are the 10-bit codes of V-Log at 0%, 18% and 90% reflection, and
where do they come from?

Expected answer: 128, 433 and 602. They are the vendor's own table; 12-bit
codes are four times these [S7001]. File: `library/h3/camera-curves.md`

### Q2 (basic)
At what Log C value does ARRI place 18% grey, and what is that in
10-bit codes?

Expected answer: 0.391, which is 400/1023, for Log C V3 at the EI 800
parameter set [S7000]. File: `library/h3/camera-curves.md`

### Q3 (basic)
About how many 10-bit codes is one stop of exposure near mid grey on
the common log curves?

Expected answer: about 70 to 76 on S-Log3, V-Log, Log C3 and Canon Log 2
(computed here); Log C4 and ACEScct are lower, about 54 to 59. File:
`library/h3/camera-curves.md`

### Q4 (basic)
What are ACEScct's primaries and why does it have a toe?

Expected answer: AP1 primaries; the toe below the 0.0078125 break point
makes lifted shadows behave like a film scan, which graders asked for;
above the break it equals ACEScc [S7003]. File:
`library/h3/aces-transforms.md`

### Q5 (basic)
In Resolve colour management, which input space does an untagged clip
get, and how do you override it?

Expected answer: the project's default input colour space, which is
Rec. 709 Gamma 2.4 for all presets; tag it by hand in the media pool
(not possible for camera raw) [S7010]. File:
`library/h3/resolve-colour-management.md`

### Q6 (basic)
What does the QuickTime colour code 1-1-1 mean, and which numbers
mean PQ and HLG?

Expected answer: BT.709 primaries, BT.709 transfer, BT.709 matrix. PQ
is transfer 16 and HLG is 18; BT.2020 primaries are 9 [S7010][S7019].
File: `library/h3/container-tags.md`

### Q7 (basic)
What are EBU R 103's 10-bit nominal and preferred ranges, and the share
of the image that must be affected before a meter flags a gamut error?

Expected answer: nominal 64 to 940, preferred 20 to 984 (total 4 to
1019); flag only above 1% of the image [S7020]. File:
`library/h3/delivery-limits.md`

### Q8 (basic)
What contrast ratio must body text reach, and what does white text on a
212,175,55 gold give?

Expected answer: at least 4.5:1 (3:1 for large text) [S7028]; white on
that gold is 2.10:1, a fail; black on it is 9.99:1. File:
`library/h3/delivery-limits.md`

### Q9 (basic)
What input does FFmpeg's `tonemap` filter expect, and what must come
before and after it?

Expected answer: single-precision float, linear light; linearise first
(for example zscale to linear) and convert to the display transfer after
with zscale [S7013]. File: `library/h3/tonemap-operators.md`

### Q10 (basic)
Which Dolby Vision metadata level holds the analysis, which holds v4.0
trims, and which holds MaxCLL and MaxFALL?

Expected answer: Level 1 analysis, Level 8 v4.0 trims (Level 2 is the
v2.9 trims), Level 6 MaxCLL and MaxFALL [S7010]. File:
`library/h3/dolby-vision-and-hdr-trims.md`

### Q11 (basic)
What does 4:2:0 do to a one-pixel red edge on green?

Expected answer: colour is shared across pixels, so the edge becomes two
pixels of a mixed colour (run here: (188,22,0) and (66,139,13)); 4:4:4
keeps it. Do keys and type in RGB or 4:4:4. File:
`library/h3/chroma-and-illuminants.md`

### Q12 (basic)
A phone advertises 3000 nits peak. Should a face be graded to that?

Expected answer: no. Peaks are small areas under brightness limiting;
keep diffuse white near 203 nits in HDR and 100 in SDR, faces well under
it [S7010][S7017]. File: `library/h3/phone-screens-and-peaks.md`

### Q13 (basic)
What does the halation recipe in the pack act on, and over what
distance does the red glow fade?

Expected answer: highlights over about 80% of the scale, red channel
only, blurred and screen-blended at about 60%; run here it fell from
+49 at the edge to +10 at 15 px, +2 at 30 px, 0 at 60 px [S7025]. File:
`library/h3/looks-catalogue.md`

### Q14 (expert)
A phone log clip arrives untagged and looks flat. What happened and how
do you prove the right curve?

Expected answer: with no metadata Resolve falls to the default input
space, Rec. 709, so log is read as display light [S7010]. Tag the clip by
hand with its curve and gamut, then check a grey card against the table
(within about 20 codes of the expected value) [judgment]. Do not stack a
look LUT. File: `library/h3/camera-curves.md`

### Q15 (expert)
ACES 1.3 and 2.0 render the same saturated red (ACEScg 0.6, 0.02, 0.02)
for an sRGB display. What does each give and what does it mean?

Expected answer: ACES 1.3 gives (0.799, -0.412, 0.038), a negative green:
out of gamut and clipped on display; ACES 2.0 gives (0.721, 0.006,
0.135), inside the gamut. Neither is "true"; freeze the version in the
pass [S7005][S7008]. File: `library/h3/aces-transforms.md`

### Q16 (expert)
Why must the timeline colour space not change once grading starts, and
what can change freely?

Expected answer: every grade depends on the mathematics of that space, so
a change alters every grade; the output colour space can change to make
new deliverables [S7010]. File:
`library/h3/resolve-colour-management.md`

### Q17 (expert)
State Resolve's SDR to HDR mapping in nits and how it differs with the
203 nit option.

Expected answer: 0 to 50 nits unchanged, 51 to 90 mapped to 51 to 100,
91 to 100 mapped to 101 to 1000; HDR to SDR reverses it. With the 203 nit
reference on, 100 nit SDR maps to 203 so SDR white stays white beside HDR
diffuse white. It is a start: trim every shot [S7010]. File:
`library/h3/resolve-colour-management.md`

### Q18 (expert)
What do "HDR ER 1000/2000" and the "Limit Output Gamut To" settings do?

Expected answer: ER sets input mapping to 1000 nits while the grade is
not clipped until 2000, leaving headroom; Limit Output Gamut hard clips
to a smaller gamut (for example P3) inside a larger container (Rec.
2020) [S7010]. File: `library/h3/resolve-colour-management.md`
