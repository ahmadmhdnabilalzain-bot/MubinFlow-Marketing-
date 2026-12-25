# Playbook: direct production (art direction, smart assets)

We generate, or work from the client's own photographs and footage. We
sell no shoot.

## Trigger

A signed-off `creative-direction` needs original pictures, video,
illustration or generated assets.

## Inputs

`creative-direction`, `video-brief`, shot list, the client's photographs
and footage. For technique, see
[video-production](../../video-production/SKILL.md); for editing and
the final check, [video-editing](../../video-editing/SKILL.md).

## Steps

1. **Plan outputs first.** List every cut-down, format and language
   before anything is made. Done when every shot maps to an output
   ([budgets](../frameworks/production-budgets.md)).
2. **Write the shot list** with the beats from the story structure,
   reference frames and the framing rules
   ([imagery](../frameworks/imagery-motion.md)).
3. **Choose people** (the client's own, or generated adults of 21 or
   over). Age, look, clothes and manner come from the brand and the
   role; variety only breaks a tie ([cultural
   sensitivity](../frameworks/cultural-sensitivity.md)). Done when
   each real person has a consent record ([rights](rights-clearance.md)).
4. **Take in the client's material.** Check size, sharpness, rights and
   consent of each file. Done when every gap is named.
5. **Post.** Direct the edit and grade; audit subtitles in Arabic
   and English; check safe zones ([platform
   native](../frameworks/platform-native-creative.md)).
6. **Direct smart assets** by [smart
   assets](../frameworks/ai-asset-direction.md): prompt as brief,
   finishing, log.
7. **Check the crops.** For each cut-down from a wider master, apply by
   reading `scripts/crop-check.mjs`; soft cut-downs are named and fixed
   ([production quotes](../frameworks/production-quotes.md)). Place
   each step inside the stated hours with `scripts/hours-fit.mjs`
   ([hours open](../frameworks/signoff-dates-and-fixed-slots.md)).
   Done when no cut-down is silently soft and the schedule fits.
8. **Wrap.** Collect consent records, licences, source files, version
   log. Store with the signed-off files.

## The hero film spec (products that must be exact)

For a hero film of 30 s or more, the shot list is a frame-timed table
at the delivery frame rate (24 fps), built by
[hero film craft](../frameworks/hero-film-craft.md): contiguous in
and out frames from 1 to the total, no gap or overlap, 10 to 20
shots for 60 s, one hold of at least 48 frames, an end card of 48 to
96. For the exact product:

- The dial and any Arabic engraving come from real macro photographs
  (the client's own); they are never generated.
- Write the cutdown frame counts (720, 360, 144) beside the table so
  every shot maps to an output (step 1).
- Log anything generated (animatic, previsualisation, background
  extension) and inspect it at 200 per cent before it is shown.

## Decision points

- A person withdraws consent: stop and remove; never publish
  "because it was filmed".
- Client footage falls short: fix in post, generate the missing plate,
  or ask the client for a better file.

## Quality gate

Every output is covered; consent records and licences are filed.

## Output

Production assets ready for sign-off, filed with a source log, handed to the
designer or social team.

## Failure modes

- One angle only. Detect: no safe cut-downs.
- Missing consent records. Detect: log lines empty.

## Choosing

- The client's own photos and footage: fits real people, places and
  product truth. Generate: fits ideas and plates; see smart asset
  direction. CGI: fits impossible views and product launches; read the
  pipeline pages for colour and file formats [S7715][S7717].
- Hero film spec for products that must be exact: fits watches,
  jewellery and cars.
- Loudness and captions in the delivery spec: social film -14 LUFS,
  audio ad -16, -1 dBTP; a spot adds the short-term limit
  ([short-form loudness](../frameworks/short-form-loudness.md));
  captions on synchronised media [S7707].

## More traps

- A hero product generated and then shown as the real one.
- Delivery with no loudness figure.
