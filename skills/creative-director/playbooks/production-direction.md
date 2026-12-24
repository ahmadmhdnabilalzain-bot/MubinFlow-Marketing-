# Playbook: direct production (art direction, smart assets)

**Shoots are advice only: not a service we sell.** We generate, or work
from the client's own photographs and footage. The shoot steps below
(planning, casting a set, permits, the shoot day) advise a client who
films for themselves; nothing sends an agent to offer them.

## Trigger

A signed-off `creative-direction` needs original photography, video,
illustration, a set, or generated assets.

## Inputs

`creative-direction`, `video-brief`, shot list, budget, talent and
location plans. For technique, see
[video-production](../../video-production/SKILL.md); for editing and
the final check, [video-editing](../../video-editing/SKILL.md).

## Steps

1. **Plan outputs first.** List every cutdown, format and language
   before planning the shoot. Done when every shot maps to an output
   ([budgets](../frameworks/production-budgets.md)).
2. **Write the shot list** with the beats from the story structure,
   reference frames and the framing rules
   ([imagery](../frameworks/imagery-motion.md)).
3. **Cast** (the client's own people, or generated adults of 21 or
   over). Age, look, clothes and manner come from the brand and the
   role; variety only breaks a tie ([cultural
   sensitivity](../frameworks/cultural-sensitivity.md)). Done when
   each person has a consent-form plan ([rights](rights-clearance.md)).
4. **Style.** Wardrobe, props, make-up fitted to the setting; modest,
   regionally appropriate dress for general audiences. Done when
   wardrobe is agreed in photos.
5. **Scout and permit.** Location access, building rules, filming
   permits where required. Done when written access is on file; check
   permit rules with the production partner.
6. **Pre-production meeting.** Walk the shoot with crew: references,
   shot priorities, sound, consent, safety. Done when each person
   can state the top three shots.
7. **Direct on the day.** Get the hero shots first; capture safe
   cutdown shots second; capture extras last. Check monitor against
   reference. Check consent before filming anyone who walks in frame.
8. **Review rushes the same day.** Mark selects; re-shoot needs are
   decided before wrap.
9. **Post.** Direct the edit and grade; audit subtitles in Arabic
   and English; check safe zones ([platform
   native](../frameworks/platform-native-creative.md)).
10. **Direct smart assets** by [smart
    assets](../frameworks/ai-asset-direction.md): prompt as brief, human
    finishing, log.
11. **Check the crops.** For each cut-down from a wider master, apply by reading
    `scripts/crop-check.mjs`; soft cut-downs are named and fixed
    ([production quotes](../frameworks/production-quotes.md)). Place
    each step inside the stated hours with `scripts/hours-fit.mjs`
    ([hours open](../frameworks/signoff-dates-and-fixed-slots.md)).
    Done when no cut-down is silently soft and the schedule fits.
12. **Wrap.** Collect consent forms, licences, source files, version log.
    Store with the signed-off files.

## The hero film spec (products that must be exact)

For a hero film of 30 s or more, the shot list is a frame-timed table
at the delivery frame rate (24 fps for cinema), built by
[hero film craft](../frameworks/hero-film-craft.md): contiguous in
and out frames from 1 to the total, no gap or overlap, 10 to 20
shots for 60 s, one hold of at least 48 frames, an end card of 48 to
96. On the day:

- Set the product to 10:10 before each take and read the first and
  last frame on the monitor; count the 12 hour markers.
- The dial and any Arabic engraving come from real macro photographs
  (the client's own); they are never generated.
- Write the cutdown frame counts (720, 360, 144) beside the table so
  every shot maps to an output (step 1).
- Log anything generated (animatic, previsualisation, background
  extension) and inspect it at 200 per cent before it is shown.

## Ramadan and sensitive shoots

Brief crew on fasting; schedule food shots after sunset or in
discreet settings; keep sets modest and quiet; avoid filming
consumption in public view in the day.

## Decision points

- Weather, talent or location fails: fall back to the plan B list
  built at step 1.
- A person withdraws consent: stop and remove; never publish
  "because it was filmed".
- Quality falls short on the day: re-shoot if it is a hero shot;
  otherwise fix in post.

## Quality gate

Every output is covered; consent forms and licences are filed; rushes are
reviewed before wrap.

## Output

Production assets ready for sign-off, filed with a source log, handed to the
designer or social team.

## Failure modes

- Over-shooting one angle. Detect: no safe cutdowns.
- Missing consent forms. Detect: log lines empty.
- Talent unprepared. Detect: stiff takes; run a warm-up.

## Effort

One day of prep per shoot day; the same again for post.

## Choosing

- The client's own photos and footage: fits real people, places and
  product truth. Generate: fits
  ideas and plates; see smart asset direction. CGI: fits impossible views
  and product launches; read the pipeline pages for colour and file
  formats [S7715][S7717].
- Hero film spec for products that must be exact: fits watches,
  jewellery and cars.
- Ramadan and sensitive shoots: fit all seasonal work; brief the stylist
  and the cultural reviewer.
- Loudness and captions in the delivery spec: social film -14 LUFS,
  audio ad -16, -1 dBTP; broadcast or cinema the buyer's sheet, else
  -23.0 [S7700]; a spot adds the short-term limit
  ([short-form loudness](../frameworks/short-form-loudness.md));
  captions on synchronised media [S7707].
- Directing talent: fits a shoot with cast; see
  [freelancers and talent](../frameworks/freelancers-studios-talent.md).

- Code-built motion: review the render command before it runs
  ([render plan](../frameworks/render-plan-review.md)).

## More traps

- A hero product generated and then shown as the real one.
- Delivery with no loudness figure.
- A set built before the cultural read.
