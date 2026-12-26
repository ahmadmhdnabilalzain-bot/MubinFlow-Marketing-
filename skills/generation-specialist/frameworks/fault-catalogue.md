# Fault catalogue: what goes wrong, how to prevent it

Verified: 2026-12-06

Use to design a shot against its likely faults, to name a fault in an accept
row or a refusal, and to choose the repair. Each entry: how it looks, where
it comes from, the prevention (written into the shot), the repair, and
whether it is a model limit (then change the shot, never the wording). Most
entries are craft judgement from practice [judgment]; those with a source
carry it.

## Bodies

1. **Hands and fingers.** Wrong counts, merged or extra fingers, a hand that
   changes shape when it moves. Prevent: where the shot needs hands, at
   rest or holding one simple object, then check them; never a fine action
   (pouring, tying, typing). Repair: change the shot. Model limit.
2. **Faces in motion.** Face changes between the first and last second;
   symmetrical, waxy faces that degrade once animated [judgment]. Prevent: an
   anchor still as the first frame, a short clip, the face small or in
   profile, a slow turn. Repair: re-anchor from an accepted frame.
3. **Crowds.** Repeating faces, merged bodies. Prevent: three figures or
   fewer, backs, silhouettes, depth blur. Model limit.
4. **Anatomy and gait.** Legs that cross, feet that slide, a limb too long.
   Prevent: medium or long shot, slow walk, seated or standing figures,
   no running. Repair: change the shot; cut on the edit.
5. **Eyes and gaze.** Eyes that look at nothing or two ways. Prevent: say
   where the gaze goes (at the cup, at the camera, out of the window)
   [judgment].

## Objects and products

6. **Product drift.** Shape, proportion, colour or label changes across the
   clip or against the client's photo. Prevent: image to video from the real
   photograph, a locked frame, name what is unchanged [judgment]. Repair:
   composite the real one. Hard gate (see product fidelity in
   `media-generation`).
7. **Invented sides.** The model makes up the back of a pack that the picture
   does not show. Prevent: references of the sides, or no orbit beyond the
   known face.
8. **Words, logos, Arabic lettering.** Misspelled, mirrored or invented text
   on packs, signs, screens, shirts; unwanted subtitles that the model adds
   to speech [judgment]. Prevent: no words in the shot where avoidable; leave
   clean areas; end the prompt "no subtitles, no text". Repair: composite
   or render. Model limit for our standard (never asked of a model).
9. **Exact colour.** A brand colour is off by a shade. Prevent: do not judge
   a brand colour on a generated frame; the grade and the renderer fix it.
10. **Counting.** "Four cups" comes out three or five. Prevent: one, or an
    unfixed few.
11. **Duplication.** A subject split or doubled (two lamps, two cups).
    Prevent: "the same continuous instance, do not duplicate or split";
    one of each [judgment].
12. **Physics.** Liquids, steam, splashes and cloth that behave oddly; a pour
    that defies gravity. Prevent: short, slow, close, one liquid action,
    steam rather than splash. Model limit beyond that.

## Scene and light

13. **Wrong place.** A generic look-alike for a real landmark or a street.
    Prevent: use a photograph as a still or reference; Nano Banana's image
    grounding helps for a real building or species, never a person [judgment].
14. **Light that changes.** The key light moves between frames or comes from
    two sides. Prevent: one named light direction and time of day in every
    prompt of a piece.
15. **Banding, smear and softness.** Gradients step, fast edges smear,
    detail is soft. Prevent: bitrate high where compression is the visible
    problem, slower motion, a higher tier for the final only [judgment].
16. **Tiling and seams.** Repeating pattern or seams in very wide or tall
    pictures. Prevent: use the ratios Nano Banana 3 lists, 1:4 to 4:1 and 1:8
    [S3]; check anyway.
17. **Colour shift after an edit.** A picture edit drifts the whole frame
    (magenta, sharper) [judgment]. Prevent: edit with a narrow scope and, for an
    approved still, composite the edited part onto the original [judgment].

## Film

18. **Drift in a long clip or an extension.** Identity and layout wander
    after several seconds or after an extension of an extension [judgment].
    Prevent: short clips, stages with end states, re-anchor from a fresh
    start frame [judgment].
19. **Two arcs, one dropped.** The model compresses or omits a beat [judgment].
    Prevent: one arc per clip.
20. **Timing off.** An event lands before or after the second asked for.
    Timestamps are budgets, not frames [judgment]. Prevent: ask for beats, cut
    in
    the edit.
21. **Stretched last frame.** First and last stills differ in ratio [judgment].
    Prevent: one ratio.
22. **Sound faults.** Stray music, speech, or a second voice; the wrong
    language; a hiss [judgment]. Prevent: audio off when a bed or voice will be
    laid; reinforce language and accent for dialogue [judgment].
23. **Lip sync.** Mouth moves with no word, or words do not match. Prevent:
    voice first, line fitted to the clip, clip short (see speech to camera).
24. **Unwanted camera.** Shake, flares or cuts the prompt did not ask for,
    usually from "cinematic". Prevent: name the camera, not the genre.
25. **Moderation.** `nsfw` status on input or output [judgment]. Prevent: no
    revealing dress or contact, no real likeness; never reword to evade.

## The use of this file

Write each accept row as the absence of a catalogue fault, in the asset's
words: "hands: none in frame or five clear fingers"; "label equals the
client's photograph at the last frame". See [accept rows](accept-rows.md).

## Choosing

Pick the entry's advice by the kind of fault:

- A model limit (hands, text, physics, distant detail): change the
  shot; never the wording.
- A prompt fault (an ignored negative, a mixed instruction): rewrite
  the prompt.
- A reference fault (the wrong thing taken from a reference): rewrite
  the role line or crop the reference.
- A seam between two sources: composite, or generate both on the same
  light.
- Near alternative: fix it all in post. Right for a small patch
  (compositing pack); wrong for a fault in every frame.

## Decision rule

Look the fault up before the second attempt. If it is a model limit,
the second attempt is a different shot, not a different sentence.
