# Worked decisions, seven to twelve

Verified: 2026-12-14

Read with [worked-decisions.md](worked-decisions.md) when a situation
is unclear. Each case: situation, the junior alternative, the senior
call with numbers, why the junior is worse, the evidence. Fictional
clients only. `viewer-or-check` marks a check that needs a viewer
(blind model viewers, `packages/viewer-av`). Numbers are starting
points. [judgment]

## 7. "More energy" for a serious brand

**Situation.** Tharwa Advisory, 16:9, a 45-second explainer on
corporate tax deadlines. The managing partner says the draft is flat and
asks for more energy.

**Junior.** Counters on every figure, springs on titles, a whoosh on
each cut, a glitch transition at the chapter turn.

**Senior.** Keep level 1 ([restraint.md](restraint.md)) and lift level 2
where it earns attention: a mask reveal on the headline (12 frames,
standard decelerate), a stagger of 3 frames on the three deadline
rows, a 9-frame dissolve at the chapter. Figures and dates stay
still for their reading time. Pace comes from cutting 6 words from the
script and tightening holds to the reading time plus 0.5 s, not from
effects. Motion fills 30 per cent of frames.

**Why the junior is worse.** A counter on a deadline suggests a number
that is moving; the viewer cannot trust a figure that changes while
read. Bounce and glitch are wrong for tax advice and add nothing the
viewer needs; the brand's trust is the asset. The senior shows what
changed and why.

**Evidence.** Motion budget from the difference series; vocabulary
against level; holds against reading time.

## 8. A call-to-action spring that clips the edge

**Situation.** Daleel Home Care, 9:16. The "Book on WhatsApp" button is
760 px wide on a frame 1080 pixels wide, side margin 120 px. The
designer likes a springy pop.

**Junior.** Default spring (stiffness 100, damping 10). Peak scale
1.163 gives 884 px: 98 px margin, inside the 120 px limit. The fix
offered: move the button 22 px inward at the end.

**Senior.** Keep the final position. Use stiffness 200, damping 20:
overshoot 4.3 per cent, peak 793 px, margin 143 px, rest at frame 14
[S2]. If the client wants more bounce, shrink the button to 700 px
so that `700 x 1.163 = 814` leaves 133 px, not move the final place.

**Why the junior is worse.** It makes the resting layout wrong to hide
a peak that lasts 3 frames; the peak still touches the limit in the
frame the viewer notices. It also leaves the button still moving 27
frames, which delays reading.

**Evidence.** Burst: extreme position and its frame, margin at the peak,
rest frame.

## 9. A keyed technician with a green fringe

**Situation.** Daleel Home Care footage of a technician in front of a
green screen, 4:2:0 camera files. Edge strips show green exceeding the
larger of red and blue by 14 levels at the shoulders; 3 per cent of core
pixels are under 0.98 alpha at the cap logo.

**Junior.** Raise the choke to 3 px until the green is gone.

**Senior.** Despill first (limit green to the average of red and blue),
then shrink 0.5 px, feather 1 px, light wrap 8 per cent from the new
background. Core clip raised to fill the cap holes. Re-measure: fringe
under 8 levels, holes under 0.2 per cent. The hair at the left of the
cap is flagged: the shot is re-lit or cut for frames 40 to 95
(`held for machine check`), and the agent says the screen was unevenly lit
for the client's next take
([keying-and-roto.md](keying-and-roto.md)).

**Why the junior is worse.** A 3 px choke eats the cap and hair into a
helmet and leaves a stairstep; the spill stays in the shirt. The fix
treats the matte for a problem that belongs to the colour.

**Evidence.** Edge strip and core hole measures at the first, middle and
last frames; hair frames marked for the blind model viewer.

## 10. Replacing the screen on a hand-held phone shot

**Situation.** Sahaab Skin Clinic's booking page, filmed on a phone in a
receptionist's hand, 7 seconds. The screen must show the new demo page.

**Junior.** Place the new screen as a static overlay, nudge by hand
every 10 frames.

**Senior.** Planar-track the four screen corners (a four-point
corner pin); check the corner error at the first, middle and last
frames and the worst frame, within 2 px. Match luminance to within 15
per cent of the old screen and add the plate's glare. The keying route mattes
the finger that crosses the screen at frames 112 to 134
([device-frames.md](device-frames.md)). Content is the client's own
capture from a demo account; no booking or patient detail is visible.

**Why the junior is worse.** Hand nudges every 10 frames make the
screen swim between keys; at hand-held motion of 30 px a frame the
error between keys is 100 px or more. A planar track uses the whole
surface and is steadier than any single point.

**Evidence.** Corner error at four frames; mean luminance ratio;
matte measures on the finger frames.

## 11. A cut or a whip for a grinder to pour

**Situation.** Rimal Roastery, 9:16, 15 seconds. Shot A: a hand pulls
the grinder lever. Shot B: coffee pours into a cup. The editor suggests
a 6-frame whip.

**Junior.** Whip pan transition with 360-degree motion blur.

**Senior.** A cut on the action: shot A ends 2 frames into the pull;
shot B starts as the stream begins. The shapes match (the lever arc and
the pour arc) and no effect is needed ([transitions.md](transitions.md)).
Save the whip for the chapter turn, once.

**Why the junior is worse.** A whip hides a join the action already
makes, costs 6 frames of the 15 seconds, and a second effect in a piece
that has one chapter says nothing. The cut also lets the sound lead.

**Evidence.** Difference score at the cut matches the piece's cut
scores; match of arcs within 5 per cent of frame position.

## 12. A lower third for an editor and for a web page

**Situation.** Daleel Home Care wants an animated name card that an
editor will place in a video, and the same card as an overlay on a
web page. Three seconds, 30 fps.

**Junior.** An H.264 file on a black background, screen blend in the
editor and `mix-blend-mode` on the web.

**Senior.** Two files. For the editor: ProRes 4444, pixel format
`yuva444p10le`, PNG frames; about 124 MB at 330 Mbps for 3 seconds
[S6][S27]. For the web: VP9 WebM with `yuva420p`, rendered in one pass
[S6], plus an HEVC alpha file for Apple browsers, tested in the
audience's browsers [S33][unverified]. State straight alpha in the
hand-off.

**Why the junior is worse.** A screen blend turns every dark pixel of
the card transparent; a dark plate behind it shows the box edge; the
alpha cannot be moved to another background. A ProRes file sent to the
web page is 124 MB.

**Evidence.** File data show an alpha pixel format; composite over
white and magenta and measure edge strips; file sizes.

## Choosing

Use the six cases as precedents when a new brief matches: serious
brand asked for more energy (7), a call-to-action overshoot (8), a
key fringe (9), a screen swap on a hand-held shot (10), cut or whip
(11), a lower third for two media (12). Each fits a brief with the same
conflict; none fits a brief that differs in brand register or
platform. When no case matches, run the six questions in
[two candidates](two-candidates.md) and write a new case. [judgment]
