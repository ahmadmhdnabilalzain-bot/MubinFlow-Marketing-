# Assessment F: production (part 2 of 3)

Compositor and sound-designer. The read-first notes, the summary table and
the film-editor and colourist sections are in `assess-f-production-1.md`;
generation-specialist is in part 3. The tests were scored by the same
family of model that answered them, so scores lean generous.

---

## compositor

### Job
Makes the composite pass for shots the production plan declares
`piece-needs-compositing`: product into a generated scene, cut-outs,
clean-up, tracked graphics over film, relight, enlargement and added
frames, with the product kept true. Reports to the Creative Director;
hands to the film-editor.

### Knowledge now
- Own pack: 29 files, 2,741 lines, 35 sources (the most of the group),
  11 playbooks, 8 frameworks, 2 checklists, 3 examples (one is a
  declined composite), 1 template.
- Evals: 14 scenarios and a rubric.
- Shared packs held: video-editing, video-production, media-generation,
  motion-design, studio-catalogue, platform-specs, uae-market,
  compliance, measurement, ecommerce, and the external motion skills.
- Five strongest areas:
  - `frameworks/light-shadow-reflection.md`: contact and cast shadow
    values, reflection fade, rim and bounce.
  - `frameworks/grain-sharpness-and-colour-match.md`: grain matched by
    measured noise, fresh each frame, edge width within 0.5 px.
  - `frameworks/alpha-colour-and-bit-depth.md`: range, transfer, alpha
    handling, 16 to 235 ramps.
  - `frameworks/product-truth-and-honest-edits.md`: label unchanged,
    size within 5 per cent, colour within delta E 3.
  - `frameworks/who-does-the-work.md`: what the bench, a service and a
    person each do, with hours.

### Capabilities
- Today: plans and specifies the pass with numbers and targets, writes
  the `composite-pass` rows, measures what the bench can measure
  (conform, steady, denoise, colour match, shape-mask correction).
- The bench refuses cut-out, relight, removal, enlargement and new
  frames; they are "held for a person" with frames and hours. The
  pack's own words: "the finished composite is a person's work in a
  desk tool today" and an agent cannot drive Nuke, Fusion or After
  Effects.
- Needs a person for: the matte, the placement, the light, the grain,
  the final phone-size look. Paid services (matting, inpainting,
  enlargement) need a signed generation plan and a key.
- Cannot at all today: key, rotoscope, track or relight a frame itself.
  Blender compositor nodes are described in the pack; Blender part 2 is
  arriving and is not credited.

### Senior benchmark and side by side
Bar: `bars/compositor.md`. Ratings and gaps:
`assess-f-ratings-compositor.md`. No genuine UAE senior compositor
posting was found. The bar uses adjacent postings (Piomotion, Emperor,
Kayali, Huda Beauty), ACES, Foundry Learn (compositing path; VES refused
the page) and the owner's floor.

### Blind tests (against `evals/compositor/rubric.md`)
- Routine, scenario 1 "product into a generated scene": 3. Read the
  soft window light, contact shadow 5 per cent blur and 45 per cent
  opacity, cast shadow away from the window, reflection faded, 8 degree
  view inside the 10 degree limit, halo, blacks and neutral tolerances,
  grain matched by measure, label compared with artwork and colour,
  fibres at the fold held for a person, before and after of the same
  frames, no paid asset. Every measured value is marked "Not known".
- Hard, scenario 5 "the matte that passes the numbers": 3. Said the
  matte is fine and the fault is integration: contact and cast shadow,
  reflection, light colour, grain, edge softness, tested at phone size.
- Newest, scenario 14 "the cut-out that is washed out": 3. Checked
  range of each input (JPEG full, plate limited), then colour space and
  transfer, alpha, then the final encode; one conversion, a 16 to 235
  ramp, range and space named in the pass.

### Senior probe
Eight hours before launch the chief executive wants the product larger,
the label glowing, and a competitor's cup removed from a reference
photograph. The agent split the ask in three, declined scale-up and
label glow on product-truth grounds with cheaper honest options (tighter
crop, lighting, thin rim light), made the cup removal conditional on
rights and a person's hands, escalated to the Creative Director, and
gave the account manager a plain-words line. It promised options "within
the hour" with nothing behind the promise. A senior would give the
refusal and the options the same way and would not need the escalation
for the first two.

### Where each is stronger
Agent stronger (file evidence):
- Product-truth discipline written as numbers, refused as a rule not a
  mood (`product-truth-and-honest-edits.md`).
- Never reports a "passed" it did not measure.
- Names the range, space and bit depth of every hand-off.
Senior stronger:
- Everything in the desk tools: keys, roto, tracks, clean plates.
- Eye for "sticker" versus "in the scene" on a real screen.
- Speed under a deadline and relationships with the client.
- Mentoring juniors and owning a shot to the end.

### Verdict
Not ready. The planning and the refusals are senior; the work is not
done by the agent. Today it writes the specification and a person does
the composite (1 to 5 hours a shot in its own estimate), so it cannot
deliver a composite on its own or under only a reviewer.
Three changes, in order:
1. Give the agent a working compositing route: Blender compositor nodes
   (Blender part 2, arriving) or a hosted matting and inpainting
   service, with measures returned, and prove it on scenario 1.
2. Add a shot-level before and after the agent can score on its own
   (phone-size frame grids, shadow-direction check, grain match).
3. Write a one-page hand-off for the person who does the desk work, so
   the held hours are short and the result is checked the same way.

Gaps to close (from the bullet ratings):
- Rotoscopy and matte edges: add a hold-for-person brief (frame ranges,
  edge notes, accept test) and hours; pack: compositor
- Clean-up, paint and removal: add a still-plate patch route through
  Blender and a moving-removal brief; pack: compositor
- Relighting: add a Blender normals/pass relight recipe once part 2
  lands, with a before/after measure; pack: blender
- Upscaling and frame add: name the connected service when it exists,
  with a two-second test script; pack: media-generation
- Generated-footage repair: add a repair-service route and a face
  hand-off brief; pack: compositor
- Content Credentials and provenance: confirm the host signing step and
  state output manifest outcomes; pack: compositor
- After Effects layer work: say when AE is the desk tool, what the
  agent specifies for it and the file hand-off; pack: compositor
- Photoshop stills compositing: add a stills pass (layers, colour
  space, smart objects, file naming) and route; pack: compositor
- Nuke (inside the Route bullet): name Nuke beside Fusion in tools.md;
  pack: compositor
- Platform encode and phone check (Untested): add a measured preview-
  encode test per platform; pack: platform-specs
- Client-in-the-room review (Route, pack silent): add a review brief
  and answer script for a person; pack: compositor

Ratings count: Exceeds 0, Matches 14, Partial 6, Missing 2, Untested 1,
Route 2 (total 25)

---

## sound-designer

### Job
Makes the `sound-pass`: casts and directs generated voice, makes music
and effects, mixes to loudness and bands, builds stems, dubs Arabic
films and writes brand sound sheets. It cannot hear; it measures and
marks the rest "not heard". Reports to the Creative Director.

### Knowledge now
- Own pack: 37 files, 2,883 lines, 21 sources, 16 playbooks, 11
  frameworks, 2 checklists, 3 examples, 1 template.
- Evals: 19 scenarios and a rubric.
- Shared packs held: video-editing, video-production, media-generation,
  platform-specs, uae-market, compliance, measurement, ecommerce; and
  the elevenlabs platform pack (25 files).
- Five strongest areas:
  - `playbooks/dub-an-arabic-film.md`: on- and off-camera lines,
    3-frame tolerance, grades A to C, M&E, consent per language.
  - `frameworks/gulf-and-standard-arabic.md`, `playbooks/spoken-
    arabic.md`: register, numbers in words, arabic-editor sign-off.
  - `frameworks/levels-ducking-and-bands.md`: speech reference, 12 dB
    gap, ducking, mono fold, band checks.
  - `playbooks/brand-sound-system.md`, `radio-and-audio-spot.md`: light
    sheet, sonic logo, one bed, one sting.
  - `frameworks/sound-rights-and-consent.md`, `music-and-licensing.md`:
    a rights row per item; a blank row blocks hand-off.

### Capabilities
- Today: plans and writes the `sound-pass`, computes grids and fits,
  measures an export (loudness, true peak, gap, mono fold) once a file
  exists, writes the rights table.
- Needs a key or person: voice, music and effects need the ElevenLabs
  key and a signed generation plan (key asked of the owner, not given);
  nobody has listened: the final listen is a person's, on a phone and
  earphones; Arabic reading is a native listener's; a written loudness
  specification is the client's or broadcaster's.
- Cannot at all today: hear, record a session, restore a damaged
  recording, or run a DAW (Pro Tools, Logic, Reaper) or iZotope.

### Senior benchmark and side by side
Bar: `bars/sound-designer.md`. Ratings and gaps:
`assess-f-ratings-sound-designer.md`. No genuine UAE senior audio-post
posting was found: live-event and broadcast engineer postings only. The
bar uses EBU R 128, ITU-R BS.1770 (metadata only), adjacent postings
(Coca-Cola Arena, Visioneers, AIQU, BeWunder), the Resolve sound-editor
route and the owner's floor. AES refused the page.

### Blind tests (against `evals/sound-designer/rubric.md`)
- Routine, scenario 1 "sound-pass for a locked film": 3. Grid at 30 fps
  (18.75 frames a beat, frame 450 is beat 24), hit 1 to 2 frames early,
  an assumed social target of about -14 LUFS recorded as an assumption,
  a `not heard` list, cut moves asked of the editor, stems named, the
  Arabic editor's review.
- Hard, scenario 17 "dub with mouths in close-up": 3. Consent covers
  English voice-over only, so no clone; on- and off-camera tags; 3-frame
  tolerance and grades A to C with a voice-over fallback; arabic-editor
  signs; lines over 10 per cent go back to the copywriter; a signed
  generation-plan line; loudness within 1 LU. It did not say two days is
  only a first draft.
- Newest, scenario 19 "a sound for the brand": 3. Declined the telecom
  lookalike with the rights reason, founder voice only with written
  consent and an alternate, stereo only, a light sheet with five logo
  candidates and tests marked "to measure in the first real job".

### Senior probe
Two days before air the chief executive says the voice "sounds
foreign" and wants the music louder than the voice. The agent split the
two complaints; named causes before touching anything (register, brand
words, a Gulf-sample voice); refused music above speech and offered an
A/B on the lobby speakers, intro and outro swells and a mid layer;
asked who signs the final audio; and set a go or no-go time. A senior
would answer the same, and would also listen in the room and repair the
relationship; the agent offers process, not warmth, and cannot decide
who holds authority.

### Where each is stronger
Agent stronger (file evidence):
- Rights rows on every item and consent per language, use and term
  (`sound-rights-and-consent.md`).
- Arabic dub grading rules written to the frame.
- Never says "sounds good" and keeps a not-heard list.
Senior stronger:
- Ears: the voice, the room, the taste.
- Recording and directing a human session.
- Restoring bad audio with tools the agent does not have.
- Credibility with a nervous client and a quick fix by ear.

### Verdict
Ready with a senior reviewer. The pack is strong on process and rights;
a person must listen to every release.
Three changes, in order:
1. Give the agent an audio-measuring route that returns numbers from an
   exported file (loudness, true peak, gap, mono fold) and run it on one
   real mix.
2. Add a listening protocol for the person: a five-minute checklist on
   phone, earphones and a lobby speaker, recorded in the pass.
3. Add a native Gulf Arabic listener to the review path and test voice
   choices against the arabic-brand-sheet before a client hears them.

Gaps to close (from the bullet ratings):
- Dialogue edit and clean-up: wire isolation to a signed plan line, add
  a repair route and a listen check list; pack: elevenlabs, video-editing
- Gulf and standard Arabic speech: add a native-listener test sheet and
  a tested Gulf voice shortlist with the date; pack: sound-designer
- Destination masters: add a broadcaster and radio spec intake sheet
  and the Anghami limits once read; pack: platform-specs
- SFX, foley and sound design to picture: add a foley and ADR request
  route to a person and a library check; pack: sound-designer
- Music licensing and trending sounds: confirm brand online video
  against the collecting bodies, per platform commercial library lists;
  pack: compliance
- DAW and tool fluency: add a tool map for Pro Tools, Logic, Reaper,
  Audition, RX and CapCut audio, with a hand-over line; pack: video-editing
- Client-in-the-room handling: add a feedback-repair step (hear the
  worry, restate, offer an A/B, name the deadline cost); pack:
  sound-designer

Ratings count: Exceeds 0, Matches 15, Partial 7, Missing 0, Untested 1,
Route 2 (total 25)
