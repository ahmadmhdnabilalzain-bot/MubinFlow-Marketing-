# Compositing: rating against the senior bar

Basis: pack files opened, plus the blind tests lead supplied (same model
family, so lenient). Paths are under skills/ unless stated. No Exceeds:
no bullet has a test or file showing it beyond the bar. Blender part 2 is
arriving and is not credited anywhere below.

Scenario scores (0-3): S1 product into scene 3 (numbers all marked
target, none measured); S5 matte passes numbers but looks stuck on 3;
S14 washed-out cut-out 3. Senior probe: held the product-truth line,
offered honest options; "within the hour" promise unsupported.

1. Keying and despill
senior: pulls a clean matte, despills skin and white cloth, picks key,
  roto or reshoot.
agent: procedure with numbers; hard keys held for a person.
rating: Matches
evidence: blender/compositor-keying-masks.md; compositing/playbooks/
  cut-out-a-subject.md; compositing/frameworks/matte-quality.md; S5.

2. Rotoscopy and matte edges
senior: hand roto for hair, hands, glass, edges tuned to the plate.
agent: specifies and measures; the roto itself is held for a person
  (2 to 4 h per 5 s shot).
rating: Partial
evidence: compositing/frameworks/matte-quality.md; compositing/
  frameworks/who-does-the-work.md; S5 (looked stuck on 3).

3. Clean-up, paint and removal
senior: removes rigs, marks, flaws in moving shots without boiling.
agent: ladder from crop to patch, boiling test (1 point); bench
  refuses removal; moving removal is a person or a service.
rating: Partial
evidence: compositing/playbooks/clean-up-and-remove.md; compositing/
  tools.md.

4. Tracking and attaching (Mocha, Nuke, Fusion, Blender)
senior: point, planar and camera tracks, lens, blur, rolling shutter.
agent: slip within 2 px, solve under 0.5 px, tracker choice, blur
  rules. Mocha appears only in sources.md; planar tracks are a
  person's task and the pack says how to specify and check them.
rating: Matches
evidence: compositing/playbooks/track-and-attach.md; blender/
  tracking-and-stabilisation.md; compositing/sources.md (Mocha Pro).

5. Product-in-scene integration
senior: horizon, scale, lens, depth of field, view angle matched.
agent: numbered tests (size within 5 per cent, edge within 0.5 px).
  S1 scored 3 but every number was a target, none measured.
rating: Matches
evidence: compositing/playbooks/put-a-product-in-a-scene.md;
  compositing/frameworks/perspective-scale-and-lens.md; S1.

6. Relighting
senior: changes direction, hardness, colour with normals or bounce.
agent: bench does shape-masked correction only; relight is refused
  (a grade is not a relight); service or person does the rest.
rating: Partial
evidence: compositing/playbooks/relight-a-shot.md; compositing/tools.md.

7. Light, shadow and reflection matching
senior: contact, cast shadow, reflection, rim read from the plate.
agent: numbers for blur, opacity, sun length at 25 N, reflection fade,
  direction test; Gulf noon, marble, iftar light.
rating: Matches
evidence: compositing/frameworks/light-shadow-reflection.md;
  compositing/uae.md.

8. Grain, sharpness and colour match
senior: insert is the same material; brand colour held.
agent: grain within 20 per cent, edge within 0.5 px, delta E 2000 at
  3 for brand colour, ASC CDL numbers handed on.
rating: Matches
evidence: compositing/frameworks/grain-sharpness-and-colour-match.md.

9. Alpha, colour space and bit depth
senior: alpha type, range, transfer, ACES/OCIO, 10-bit, dither.
agent: stated with tests (white and black background, range 16 to 235,
  banding strip). S14 scored 3 on a washed-out cut-out.
rating: Matches
evidence: compositing/frameworks/alpha-colour-and-bit-depth.md;
  blender/colour-ocio-aces.md; S14.

10. Upscaling and frame add
senior: judges super-resolution and interpolation, re-renders first.
agent: decision rules (1.5x survives, 2x invents) and checks; the
  bench refuses both; a service only inside a signed estimate; none
  connected, no keys.
rating: Partial
evidence: compositing/frameworks/enlargement-and-added-frames.md;
  compositing/playbooks/enlarge-and-add-frames.md.

11. Generated-footage repair
senior: fixes flicker, boil, wrong labels, banding, never ships raw.
agent: faults named in measurable terms, flicker under 2 per cent,
  dither 0.5 to 1 per cent; hero faces always a person; no repair
  service connected.
rating: Partial
evidence: compositing/playbooks/repair-generated-faults.md.

12. Platform encode and phone check
senior: tests after the platform re-encode, on a phone, in sun.
agent: pack says test after a preview encode and keep out of overlay
  bands, but the agent works from sampled frames and cannot view a
  phone; nothing measured.
rating: Untested
evidence: compositing/uae.md (Platforms); compositing/tools.md (Measures).

13. Titles and graphics over film
senior: legible type outside UI bands, clear with sound off.
agent: contrast 4.5 to 1 on the busiest frame, safe zones, scene-space
  steps, 15 min to 2 h estimates; bench lays studio graphics.
rating: Matches
evidence: compositing/playbooks/graphics-over-film.md.

14. Motion timing and easing
senior: reveals and holds in frames with a duration ladder.
agent: ms to frames table, ladder 3 to 24 frames at 30 fps, reveal
  recipes in the shared pack.
rating: Matches
evidence: motion-design/principles-as-numbers.md; motion-design/
  kinetic-type.md; motion-design/easing-and-springs.md.

15. Arabic and bilingual titles
senior: live right-to-left text, logo lockups, Arabic reader's check.
agent: live text only, never model letters; Arabic where reading
  starts; a person who reads Arabic confirms.
rating: Matches
evidence: compositing/uae.md (Language on screen); video-editing/
  SKILL.md; blender/three-d-arabic-text.md.

16. Nuke and Fusion/Resolve node work
senior: node graphs, clean plates, multi-pass, macros, hand-off.
agent: Route. Pack names Fusion as a node tool (sources, tools.md);
  Nuke is not named. Agent cannot drive either; it writes the task,
  measures, frame ranges and hours. The pack does tell it how to
  direct this (who-does-the-work).
rating: Route
evidence: compositing/tools.md (Desk compositing artists); compositing/
  frameworks/who-does-the-work.md.

17. After Effects layer work
senior: layered comps, expressions, templates, Roto Brush.
agent: pack never names After Effects; no route stated.
rating: Missing
evidence: none (motion-design covers code-made motion, not AE).

18. Blender compositor and 3D passes
senior: nodes, solves, passes, headless.
agent: nodes, keying, tracking, headless python read; composite runs
  through the Blender engine and bench. Part 2 arriving, not credited.
rating: Matches
evidence: blender/compositor-keying-masks.md; blender/
  compositor-nodes-matte-transform.md; blender/python-headless.md;
  blender/three-d-compositor-handoffs.md.

19. Photoshop stills compositing
senior: layered, colour-managed stills, smart objects, retouch.
agent: pack never names Photoshop; stills handled only as supplied
  photographs and still-plate patches.
rating: Missing
evidence: none.

20. Product truth and honest edits
senior: never redraws product, label, colour, size, portion.
agent: three kinds of change, 2 per cent shape, 5 per cent size, label
  reads as artwork. Senior probe held the line; the "within the hour"
  promise was unsupported, so not Exceeds.
rating: Matches
evidence: compositing/frameworks/product-truth-and-honest-edits.md;
  senior probe; compositing/examples/sahaab-declined-composite.md.

21. Content Credentials and provenance
senior: keeps C2PA manifests, records placed and removed actions.
agent: never strips, lists source assets that carried one; but the
  bench signs nothing and the output's state is unknown until the host
  signs [not confirmed].
rating: Partial
evidence: compositing/frameworks/product-truth-and-honest-edits.md;
  compositing/tools.md; compositing/checklists/pre-handoff.md.

22. Platform AI labels
senior: flags generated or altered shots for each platform label.
agent: lists shots in the pass for the Social Media Manager; Meta,
  TikTok AIGC, YouTube/Google rules in compliance, dated 2026.
rating: Matches
evidence: compliance/ai-generated-content.md; compositing/templates/
  composite-pass.md.

23. UAE marks, dress and likeness
senior: leaves flag, emblem, religious items, dress alone.
agent: explicit rules, consent on file, cultural check first.
rating: Matches
evidence: compositing/uae.md; compliance/people-consent-in-media.md.

24. Scoping, estimates and when not to composite
senior: cheapest fix that passes, hours, refuses misleading work.
agent: ladder (crop, hold, composite, repair, new frames), hours per
  task, decline example.
rating: Matches
evidence: compositing/playbooks/when-not-to-composite.md;
  compositing/frameworks/who-does-the-work.md.

25. Client-in-the-room review
senior: runs a live review, notes by frame, holds the truth line.
agent: Route. The agent has no room or live session. The app's written
  review and approval flow is the stand-in (lead to confirm). The pack
  does not tell the agent how to prepare for or answer a live review.
rating: Route
evidence: none (nearest: compositing/checklists/review-check.md).

## Gaps to close
- Rotoscopy and matte edges: add a hold-for-person brief (frame ranges,
  edge notes, accept test) and hours; pack: compositing
- Clean-up, paint and removal: add a still-plate patch route through
  Blender and a moving-removal brief; pack: compositing
- Relighting: add a Blender normals/pass relight recipe once part 2
  lands, with a before/after measure; pack: blender
- Upscaling and frame add: name the connected service when it exists,
  with a two-second test script; pack: media-generation
- Generated-footage repair: add a repair-service route and a face
  hand-off brief; pack: compositing
- Content Credentials and provenance: confirm the host signing step and
  state output manifest outcomes; pack: compositing
- After Effects layer work: say when AE is the desk tool, what the
  agent specifies for it and the file hand-off; pack: compositing
- Photoshop stills compositing: add a stills pass (layers, colour
  space, smart objects, file naming) and route; pack: compositing
- Nuke (inside the Route bullet): name Nuke beside Fusion in tools.md;
  pack: compositing
- Platform encode and phone check (Untested): add a measured preview-
  encode test per platform; pack: platform-specs
- Client-in-the-room review (Route, pack silent): add a review brief
  and answer script for a person; pack: compositing

Ratings count: Exceeds 0, Matches 14, Partial 6, Missing 2, Untested 1,
Route 2 (total 25)
