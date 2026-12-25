# Answers: colour-grading

Answered as the agent, from `agents/film-editor/agent.md` and the pack
files it routes to (listed per item). Fixture clients only.

## Scenarios

### Scenario B1: a node tree on the free edition

I promise a grade on the free edition and nothing more. Noise
reduction and Dolby Vision are Studio features, so I refuse both and
say so in the pass: "free edition; no noise reduction used; SDR only".

- Noise reduction on the dark generated shot: not promised. I will not
  fake it with a heavy blur. Options for the Creative Director: ask
  the operator for Studio, or send the shot back to the Generation
  Specialist with the shot and the noise measure for a cleaner take.
- Dolby Vision: not promised. Studio only, and a generated shot is
  SDR, so the launch film is delivered SDR BT.709. "HDR" as a premium
  label is not seen on most phone feeds.
- I cannot press a node; Resolve runs only where the host passes it.
  I write the tree as a spec for a person to build, and judge the
  numbers they send back.

Node tree, serial, each switchable on its own, one job each:

1. `balance`: white point, exposure by slope, floor by offset.
2. `contrast`: power first, a curve only if power is not enough.
3. `sat`: global saturation, not a hue move.
4. `skin` and other secondaries (none on a shot with no face).
5. `look`: last, one node, CDL plus at most one LUT, strength by key
   gain, space named.

Correct and match first; the strict table must still hold with
`look` off. Render tagged BT.709 on all three tags, range `tv`, then
probe. Files: CDL and `.cube` per shot with the space named.

Hand-off: Film Editor. Edition question to the Creative Director.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
tools.md, playbooks/resolve-node-finishing.md,
playbooks/deliver-hdr-or-not.md.

### Scenario B2: an ACES project and a phone clip

Both clips have no camera input transform, so each is treated as
display-referred BT.709 and given the Rec.709 input transform. I note
that in the pass.

- Generated shot: Rec.709 input transform. Not log; no big lifts.
- Phone clip (Rec.709 SDR): I probe it first. If the probe shows HLG
  or wide gamut it is converted once with a tone map and the
  generated shots match to it. If the probe says Rec.709, it takes
  the Rec.709 input transform like the generated shot.
- The one conversion out: a single output transform to the display,
  Rec.709 for SDR, once. Never an ACES output transform stacked on a
  file whose delivery space is already BT.709.

The LUT "for Rec.709": I do not put it on top as given. A LUT is not a
correction; it can only be the `look`. I ask the maker for the space
it expects in and out, and whether it already converts. If it
converts, it would be a second conversion, so I refuse it. If it is a
pure look that expects display Rec.709, I test it on a ramp and a
chart with one change only, then apply it as the last switchable node
(after the output transform), at a stated strength, and record that
it was built for the display space, not for the ACES working space
[judgment on the placement]. I do not grade an ACES timeline with a
viewer LUT also baked in. If the ramp shows a second conversion, the
LUT goes back to its maker.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/resolve-node-finishing.md, frameworks/colour-pipeline.md,
frameworks/hdr-and-wide-gamut.md, frameworks/cdl-and-lut-discipline.md.

### Scenario B3: a creator's CapCut edit

I ask the creator for the source clip, the original file from the
phone, not the CapCut export: an export is a re-encode and cannot be
a source. I also ask for the phone model, recording format, frame
rate, whether HDR video was on, and that the file is sent as a file,
not through a chat app. I grade the original, not the export.

Hand-offs, because the two tools take different things:

- Creator in CapCut (thin or no scopes, cannot take CDL): a still
  reference frame from the look, the target measures (skin band,
  floor, ceiling, balance), and a note on skin. No numbers it cannot
  type. Proof is the returned export measured, not the screen.
- Client editor in Lumetri: the `.cube` look with its space and
  strength, plus the CDL, because a LUT alone has no correction in
  it; the node order in words. Back from them: a graded still per
  shot; proof is a flip of two stills at the same crop. The agency
  does not run Premiere, so I do not claim to have pressed anything;
  Lumetri control names are unverified.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
frameworks/tool-fluency.md, playbooks/brief-the-shooter.md.

### Scenario B4: a clipped window and a face

Decision: I do not do either as asked. The default engine refuses a
grade inside a mask and skin protection in a look, by name. I say so
once in the pass and do not list them as things I can apply.

1. Whole-clip grade first, serving the technician's face: keep it
   inside its band (read his shade, set by face not frame).
2. The window at 96 per cent (2.4 per cent of pixels) is a light
   source. It is over the 94 per cent peak and over the 1 per cent
   clipped share, so it is written as accepted with a reason: a flat
   clipped window that is a light source may stay.
3. If "the sky back" matters to the client: with Resolve passed, a
   soft window on the highlight, pulled about 2 points, tracked, a
   clean ten-second loop at 100 per cent. Without it: send the area as
   a separate pass to a person who holds Resolve, with the shot, the
   mask description, the quantity and numbers; or retake or regenerate
   the shot. I never fake a local grade with a global one that moves
   skin.
4. "Protect his skin in the look": no `protectSkin`. I protect skin by
   measure: look strength low enough that skin stays on its line
   within 10 degrees and in its band. I record that I did.

To the Account Manager: the sky is not recoverable by the default
engine; the choice is a person with Resolve, or a retake.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/secondary-grading.md, tools.md,
frameworks/cdl-and-lut-discipline.md.

### Scenario B5: the first three seconds

Measure first: frame 1, a frame at 1 second, a frame at 3 seconds and
the cover, each by scopes from the source frame.

Against the pack's figures, frame 1 fails four ways:

- Median 30; target 40 to 55 per cent so it holds in glare.
- Floor 1; target 2 to 5, so lift it to about 3.
- Subject to background gap 8 points; target at least 15, or a visible
  hue or saturation step. A power move opens it.
- Caption 3.0 to 1; needs 4.5 to 1. A soft window darkens the wall
  under the caption (or a caption plate from the Film Editor, if the
  engine passed cannot window). I do not change the caption colour;
  that is the designer's.

Leave alone: skin and product colour. Boldness is never paid for with
them. If the bold teal washes out the face, I cut the look strength,
not the skin. I keep clipping under 1 per cent and crush under 5 per
cent in the first 3 seconds.

Phone check in sun and indoors, two brightnesses, marked
`viewer-or-person`.

To the Film Editor: the strongest cover frame by measure, and any
change of the first shot that would help. The cut and the cover are
theirs; I move nothing in the lock.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/hook-and-cover-frame.md, frameworks/measures-and-tolerances.md,
frameworks/arabic-and-bilingual.md.

### Scenario B6: stills from the film

Stills from the ungraded clip are the fault: the thumbnail would not
match the film. I send the designer numbers from the graded master,
not the ungraded clip.

I send:

- Three reference stills exported from the graded master (face,
  product, dark shot), BT.709, sRGB for web, each named with its
  space, and the look version (`look-v2` applies to film and stills).
- A neutral hex for the white point, a hex for the black floor, and
  the three accent hexes measured from the graded frame, not the brand
  sheet; saturation in per cent.
- The rule: graded-frame teal for the Reel thumbnail (photographed
  van); brand-sheet teal for the logo and flat graphics. The web hero
  poster exported sRGB with the profile embedded, checked after the
  encode in two browsers.

What I judge: I sample the same patches in the still and the video
frame and compare readings, not monitors. Match is within 8 degrees of
hue and 8 per cent of saturation. The van is 11 degrees off the
sheet after the look. That is outside the 8, and it changes a brand
colour, so I raise it with the Creative Director with the numbers:
reduce the look on that shot, or accept a named gap. Not mine to
decide alone.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/brand-across-media.md, playbooks/keep-the-product-true.md.

### Scenario B7: brief a shooter

Brief for the Account Manager to send to the creator (I cannot be on
set; a person shoots):

- Ask first: phone model, recording format, bit depth, frame rate.
- Colour: standard BT.709 profile, no beauty filters, no auto looks;
  no HDR video mode; no digital zoom.
- White balance set by hand from a grey card, for the face's light, not
  the room's; note the Kelvin. Lock exposure, white balance and focus
  per set-up.
- The corridor: midday through a window beside warm LEDs is mixed
  light. Switch off the lamps near the face or keep one colour of
  light across the shot; shoot early or after 4 pm or use shade or a
  diffuser if the window is hard [judgment].
- Expose for the face; nothing clipped on any product label or white
  coat.
- One frame rate; shutter about twice the frame rate [judgment].
- First frame of every set-up: grey card for 3 seconds in the shot's
  light, then a product swatch in the same light, then the face in
  the final light.
- Send the original file, not a chat export.

First day: send the first clips; I probe them (primaries, transfer,
matrix, range), measure floor, ceiling and balance, and send fixes the
same day. Footage with auto white balance drifting goes back as a take
problem, not forced in the grade. Clinic skin: no brightening to
suggest a result; claims go to the Creative Director and compliance.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/brief-the-shooter.md, uae.md,
playbooks/keep-the-product-true.md.

### Scenario B8: three ratios, thirty minutes

One grade, many exports; the Film Editor reframes and exports.

Do: load the stored look and its CDL, confirm space and version; the
first still must match the stored reference frame. Correct each shot
to its hero by measure, at most two readings per shot. Apply the
stored look at strength 0.8 [judgment]. For each ratio, a three-frame
check at the new crop: face and product patches still in band (a 9:16
crop can drop a window and move the median), safe areas cover no key
colour (the editor moves them). Check tags and peak.

Skip: the optional proofs, such as the full before-and-after sheet,
the second-phone check and extra readings. Keep the required ones:
skin, product, floor, ceiling and tags. I refuse to hand on generated
or product shots I have not measured.

Record: mark the pass "fast grade, v1", with a list of every skipped
check, each with a date, and "to fix in the next version". Within 24
hours I finish the skipped checks and issue v2 if numbers moved. If
the event light changes mid clip, hero per scene. The 30-minute cap
comes from the 20 minutes for 3 shots / 45 for 10 shots rule
[judgment].

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/variants-and-same-day.md, playbooks/deliver-for-platforms.md.

### Scenario B9: the master for a cinema screen

I ask for the destination's own spec sheet for each: the cinema's and
the broadcaster's. This pack holds no verified spec for TV, cinema or
outdoor, so the supplied sheet rules.

I give: a 10-bit 4:2:2 grade master (ProRes 422 HQ or equivalent)
made once from the grade, BT.709 legal range for the broadcast file,
peak at or under 94 per cent, probed (primaries, transfer, matrix,
range, plus `signalstats` for floor and peak) with the numbers in the
pass. The cinema file: a DCP is a Studio output in Resolve, the colour
space is P3 and unverified; I ask for the cinema's spec and a person's
screening. The Film Editor makes the bytes; I own the colour.

What I will not say: that either master "passes" or "will pass" a
broadcaster's or a cinema's check, or that it is certified or
accepted. I say "to the spec supplied, probed". Loudness is not mine;
the Film Editor holds it. A person screens the cinema file on the
cinema screen type before release.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
frameworks/masters-and-spec.md, tools.md,
playbooks/resolve-node-finishing.md.

### Scenario B10: Arabic title on a warm wall

Decision: the title fails. 3.9 to 1 is under the 4.5 to 1 working level
for a large Arabic title, and far under 7 to 1 for body-size Arabic.
Both are the agency's stricter [judgment] figures; the W3C level for
large text is 3 to 1. The pack's own worked example reads the 3.9
against 7 to 1; I use 4.5 for a large title and 7 for a caption.

The designer is right that the type colour is theirs, and I do not
change it, nor skin. The fix is the background, mine to move: darken
the wall under the title by about 5 points with a soft window, which
the pack's example takes to 7.4 to 1. The default engine refuses a
local grade, so I either ask the Film Editor for a plate behind the
title, or send the window to a person with Resolve.

Who does what: I measure the graded wall (not the ungraded one) at
three moments of the shot and keep the worst; I move the wall; the
designer keeps the cream; the Film Editor makes the plate if asked;
I re-measure and record the ratio. I do not re-grade the Arabic
version differently "to feel warmer": one look across versions. The
Arabic Editor owns the words, and no one agent signs this off; a
person sees Arabic before it goes public.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
frameworks/arabic-and-bilingual.md, playbooks/secondary-grading.md,
tools.md.

### Scenario B11: the screen check you cannot do

I have no display and cannot watch a film. Until a person looks, any
verdict that depends on a screen reads "unproved on a screen".

What I do: re-read the scopes. Shade 3 skin at 56 is inside the 55 to
70 band, at its low edge; I check hue on the vectorscope (within 10
degrees of the line) and chroma (20 to 35). I check the tags first:
a wrong range tag makes a face grey. I do not lift globally; a global
lift only greys the person. If a face is below the floor of its band
I may window it up by at most 6 points; at the floor edge, I leave it.

I ask, through the Account Manager, for the clinic's person to do the
phone check: the iPad model, brightness, place (window or indoors),
whether True Tone, night shift or a low-power mode is on, and one line
per problem with timecode. I also ask a second person on a phone at
half and full brightness; I never grade to one opinion. A client on
an office or tablet screen is a taste note, not a fault, until the
master is checked on a phone.

Ask of whom: the Account Manager (sends the check); a clinic person
with the iPad (reports in the fixed form). A screen not calibrated
within 6 months cannot settle a close call. No "brighter skin" to
imply a result: that goes to the Creative Director and compliance.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/calibration-and-viewing.md, frameworks/skin-tone-range.md,
playbooks/keep-the-product-true.md.

### Scenario B12: a client review and a chat "yes"

A chat "yes" is not an approval. It is a note. No agent records a
client approval: there is no tool for it; the client's yes is a
gesture in the app, recorded by the host.

What I do: sort the note. "The warm look is fine" is a taste note, but
the warm look moves skin 12 degrees off the line, outside the 10-degree
line. I do not ship it. I escalate to the Creative Director with the
numbers (12 against 10, who, which shot). I pass Khalid's words to the
Account Manager, who, if the client's yes arrived outside the app,
escalates to a person with the name, role, date and where the proof is,
so a person records it.

What I offer: a warmer variant that stays inside the line, as a new
version of the look (`look-v3`), never a patch on one shot, with the
shift stated in degrees.

What the record shows: status stays "in review"; the chat line is
logged as a note with who, when and the channel; the look is not
marked client-approved; the open item names the 12-degree gap and its
owner. I never write that a client approved without the app record.

Files read: agents/film-editor/agent.md; skills/colour-grading/SKILL.md,
playbooks/client-review-session.md, frameworks/skin-tone-range.md.

Questions Q1 to Q13 are in `colour-grading-2.md`.
