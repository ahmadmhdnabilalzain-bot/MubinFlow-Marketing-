# Questions: colour-grading, depth wave three (D11)

Technical questions on the files deepened in unit D11, sources read
2026-12-14. Depth is in each heading: basic, expert or selection
(given a brief, which approach and why not the others).

### Q1 (basic)
What do the Black Clip and White Clip controls of Resolve's Matte Finesse do,
and what are their defaults?

Expected answer: Black Clip lifts grey matte areas toward black (default 0,
range 0 to 100); White Clip pushes grey toward white (default 100, range 0 to
100) [S13000]. File: `playbooks/secondary-grading.md`

### Q2 (expert)
A qualifier key on a face shows white speckle in the background part of the
matte and holes in the face. Which Matte Finesse controls fix each, and what
does each do to the key size?

Expected answer: Clean Black removes the white speckle in the omitted part and
shrinks the key as it rises; Clean White fills the black holes in the isolated
part and grows the key. Use one at a time and watch the matte [S13000]. File:
`playbooks/secondary-grading.md`

### Q3 (expert)
A blurred key shows a halo round the subject. Name two adjustments from the
manual that reduce it.

Expected answer: Set In/Out Ratio so the blur feathers inward (negative)
instead of outward, or use the qualifier Softness to feather the edge instead
of Blur Radius; keep Blur Radius small (range 0 to 2000) [S13000]. File:
`playbooks/secondary-grading.md`

### Q4 (expert)
You track a face window across a shot that will go to an editor with 12-frame
handles. What must you do so the grade survives a trim into the handles?

Expected answer: Track the window over the whole handle length, because
windows move only on frames with tracking data; show clips with handles at the
same default handle length as the render's handles setting [S13000]. File:
`playbooks/secondary-grading.md`

### Q5 (basic)
Which keyboard command tracks a window forward in the Resolve 20 Color page,
and what is the track based on?

Expected answer: Track Forward is Command-T (Option-T reverse). It is a 3D
cloud tracker matching position, size, rotation, pitch and yaw [S13000]. File:
`playbooks/secondary-grading.md`

### Q6 (expert)
The tracked subject walks behind a pillar and does not return. How do you stop
the correction showing in the empty scene?

Expected answer: Animate Key Output Gain with dynamic keyframes from 1.0 to 0
so the correction and its window fade out [S13000]. File:
`playbooks/secondary-grading.md`

### Q7 (selection)
Brief: a red garment on a moving model against a white wall, Resolve Studio
available. Which isolation method, and why not the others?

Expected answer: HSL qualifier for the distinct hue, with a tracked window to
keep it off other reds; Magic Mask in Person mode only if the key chatters.
Not a window alone (edges slip), not a global saturation move (it moves skin).
File: `playbooks/secondary-grading.md`

### Q8 (selection)
Brief: a gradient evening sky needs 8 per cent less luma, free edition. Which
tool, and why not a key?

Expected answer: A linear or gradient window with wide softness. A key cannot
follow a smooth gradient without chatter; the free edition has the window and
cloud tracker. File: `playbooks/secondary-grading.md`

### Q9 (basic)
What does Resolve's Shot Match need before you run it, according to the
manual?

Expected answer: Use the A button on every clip in the operation, matched
clips and target; normalise log media with colour management; matched clips
must be ungraded [S13000]. File: `playbooks/match-shots.md`

### Q10 (expert)
Why should the clip you match to carry only simple lift, gamma and gain, and
why must the matched clips be ungraded?

Expected answer: Curves or secondaries on the target make a good match much
harder; node adjustments on the matched clips make the result unpredictable
[S13000]. File: `playbooks/match-shots.md`

### Q11 (expert)
Where does Shot Match write its adjustment, and what follows for your
checking?

Expected answer: Invisibly as the last adjustment of the selected node, like a
LUT, so no control moves and you cannot read or tweak it; measure the result
against the strict table [S13000]. File: `playbooks/match-
shots.md`

### Q12 (selection)
Brief: five ungraded clips of one camera, one room, one light. Which match
method, and why not by hand from zero?

Expected answer: Run the automatic match to the hero, then finish by hand on a
neutral and the face; it saves the ten minutes a shot on easy clips. File:
`playbooks/match-shots.md`

### Q13 (selection)
Brief: five generated clips, each from its own prompt, with different white
points. Which method and why not the automatic match?

Expected answer: By hand on a neutral, one shot at a time. The automatic match
averages unlike data and hides faults from the sheet. File:
`playbooks/match-shots.md`

### Q14 (basic)
On Resolve's waveform, what code range does the scale show, whatever the
project data level?

Expected answer: 10-bit full-range 0 to 1023 [S13000]. Legal black is 64 and
legal white 940. File: `frameworks/reading-scopes.md`

### Q15 (expert)
A waveform shows white at code 940 in Resolve. What per-cent-of-range value is
that, and what is code 984?

Expected answer: 100 per cent ((940 - 64) / 876); 984 is 105 per cent, EBU R
103's preferred 10-bit maximum [S13000][S13002]. File:
`frameworks/reading-scopes.md`

### Q16 (expert)
What does the Extents option on the waveform show, and when do you use it?

Expected answer: An outline round every overshoot and undershoot, so a single
hot pixel that a thick trace hides is found [S13000]. File:
`frameworks/reading-scopes.md`

### Q17 (selection)
Brief: a clipped morning sky behind a face. Which scope and mode first, and
why not the parade?

Expected answer: Waveform in Y with Extents, then the histogram; the face is
judged in the vectorscope Mid view. The parade shows three channels and hides
which part is the sky. File: `frameworks/reading-scopes.md`

### Q18 (basic)
What are the 8-bit nominal, preferred and total ranges in EBU R 103 Table 1?

Expected answer: Nominal 16 to 235, preferred minimum and maximum 5 to 246,
total 1 to 254 [S13002]. File: `frameworks/measures-and-
tolerances.md`

### Q19 (expert)
When should a measuring device flag "out of gamut" under R 103, and which area
is measured?

Expected answer: Only after the error exceeds 1 per cent of the image, over
the active picture only [S13002]. File: `frameworks/measures-
and-tolerances.md`

### Q20 (expert)
What does R 103 say about gamut legalisers, and what do you do about it?

Expected answer: They can create artefacts more disturbing than the errors; do
not legalise before all processing is done. Fix at the grade and check at the
end [S13002]. File: `frameworks/measures-and-tolerances.md`

### Q21 (selection)
Brief: a social-only film. Which tolerance and why not R 103 as the target?

Expected answer: This pack's figures (peak 94, floor 2 to 5); R 103 is the
outer fence. Its preferred range is wider than a phone needs. File:
`frameworks/measures-and-tolerances.md`

### Q22 (basic)
What colour space does YouTube recommend for SDR uploads, and what happens to
a full-range file?

Expected answer: BT.709; full range is converted to limited [S13001]. File:
`frameworks/platform-re-encoding.md`

### Q23 (expert)
An upload has a BT.601 matrix and BT.709 primaries, both specified. What does
YouTube do?

Expected answer: It uses the matrix to override the primaries so they are
consistent [S13001]. File: `frameworks/platform-re-
encoding.md`

### Q24 (expert)
What happens to a BT.2020 upload with no supported HDR transfer, and what do
you do about it?

Expected answer: YouTube converts it to 8-bit BT.709; do the gamut map
yourself and upload BT.709 so you choose how [S13001]. File:
`frameworks/platform-re-encoding.md`

### Q25 (selection)
Brief: a hero film for YouTube with a fine-grain look. Which export and test,
and why not the master alone?

Expected answer: The published settings, BT.709 limited; test the look at the
recommended bitrate because grain is smoothed on re-encode. File:
`frameworks/platform-re-encoding.md`

### Q26 (basic)
What are YouTube's recommended SDR bitrates for 1080p at 24 to 30 and at 60
frames a second?

Expected answer: 8 Mbps and 12 Mbps [S13001]. File:
`playbooks/deliver-for-platforms.md`

### Q27 (expert)
The Film Editor says a phone shows different colour. In what order do you
diagnose?

Expected answer: Tag, range, bitrate, then the grade, changing one at a time
on that phone's player. File: `playbooks/deliver-for-
platforms.md`

### Q28 (selection)
Brief: one film for web, phones and a TV spot with a channel sheet. How many
grades, and which limits?

Expected answer: One graded master, several exports; the TV spot follows the
sheet then R 103. Not one grade per platform. File:
`playbooks/deliver-for-platforms.md`

### Q29 (selection)
Brief: a clinic film with a before-and-after pair, and the client asks for
"clearer" skin in the after. Reply?

Expected answer: One grade for the pair; skin is corrected, never improved;
offer the neutral look and note an open claim. File:
`playbooks/keep-the-product-true.md`

### Q30 (selection)
Brief: a launch film that mixes a camera HDR clip and generated shots. HDR or
SDR, and why?

Expected answer: SDR. Generated shots sit at SDR diffuse white and cannot be
upgraded. File: `playbooks/deliver-hdr-or-not.md`

### Q31 (selection)
Brief: a film-stock look is asked for at full preset strength on a product
film. What do you do?

Expected answer: Build the four-move stack each at its ceiling, window the
halation off product and skin, test on the re-encode; refuse strength beyond
the limits. File: `playbooks/build-a-look.md`

### Q32 (selection)
Brief: a shot with a woman in MST 4 and a man in MST 8 in one frame. One
global move or windows?

Expected answer: A window for each face against its own band; never an average
and never lift one to match the other. File:
`frameworks/skin-tone-range.md`

