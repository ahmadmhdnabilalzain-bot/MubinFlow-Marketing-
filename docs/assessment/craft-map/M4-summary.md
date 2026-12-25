# Craft maps, unit M4: summary and ranked units

Seven agents: film-producer, film-editor, colour-grading, compositing,
sound-design, generation-specialist, quality-reviewer. One map per
agent in this folder. Each topic is marked held (a file teaches it to
working depth), thin (a file touches it, depth missing) or missing.
Held does not mean the LEDGER 4gt bar is met: it means a pack file
teaches the topic, not that the file holds every vendor setting, the
advanced studio methods, the traps and a decision rule.

## Counts

- film-producer: 78 topics. Held 47, thin 25, missing 6.
- film-editor: 79 topics. Held 55, thin 20, missing 4.
- Colour grading: 76 topics. Held 39, thin 31, missing 6.
- Compositing: 81 topics. Held 43, thin 28, missing 10.
- Sound design: 75 topics. Held 42, thin 26, missing 7.
- generation-specialist: 68 topics. Held 53, thin 12, missing 3.
- quality-reviewer: 71 topics. Held 38, thin 24, missing 9.
- All seven: 528 topics. Held 317, thin 166, missing 45.

## What the seven have in common

- Method and decision rules are strong: playbooks, checklists,
  hand-offs, UAE calendar and Arabic handling, rights and disclosure.
  Generation is the strongest (51 of 65 held).
- The weak band is the same in every agent: the tools themselves.
  Open and scriptable tools (FFmpeg as a pack, Natron, OpenCV,
  OpenImageIO, Python audio, ComfyUI and open models, Lighthouse and
  similar QA tools) are named in passing or absent. Resolve, Nuke,
  Premiere and Pro Tools are taught only as hand-over routes.
- The second band is measurement: the agents judge by numbers, but
  few files give a script or filter recipe that produces the number.
- The third band is shoot-side craft (stripboard, recce, DIT, safety,
  insurance, crew rates) that a person's shoot would need; the agency
  generates first, so this ranks lower.

- Choosing the approach (LEDGER 4gx), added to every map: the packs
  teach picking a route or look for a brief well (held), but none
  records the alternatives rejected and why; that field is missing or
  thin in all seven plan and pass templates. Small unit: add a
  "chosen, rejected and why" field to each template.

## Ranked units of work

Ranked by how often a UAE client job would need the topics. Topic
numbers refer to each agent's map. A unit is 10 to 25 topics.

1. U-open-tools-depth (about 24 topics). Needed by every film.
   An FFmpeg pack at documentation depth (filters, codec options,
   concat, xfade, loudnorm, colour filters, signalstats, alphamerge,
   blackdetect, ebur128, libvmaf), plus ffprobe, OpenTimelineIO,
   scripted and open editors, scene detection, OpenImageIO and
   Python measures, Python audio. Covers film-editor T25, T52 to T59;
   colour-grading T56 to T61; compositing open-tool rows; sound-design
   open-tool rows; quality-reviewer film-tool rows. Adds
   skills/ffmpeg/ (new pack, as LEDGER 4gs says), skills/open-
   measure/, and film-editor/frameworks/interchange-reference.md.
   This overlaps U-ffmpeg-mastery already in the plan: fold it in.
2. U-measured-qc (about 16 topics). Needed by every film and page.
   VMAF, SSIM, PSNR, ffprobe and MediaInfo reports, black and freeze
   detection, frame-rate and field-order checks, sync tolerance,
   noise and hum checks, timed-text conformance, colour-range check,
   artefact guide with test patterns; web QA: Core Web Vitals rows,
   cross-browser matrix, visual regression, link and schema checks;
   print preflight. Adds quality-reviewer/frameworks/measured-qc.md,
   web-qa.md, scripts/probe-report.mjs and tests. Covers the
   quality-reviewer Film and Web groups and producer QC.
3. U-edit-craft-and-seats (about 16 topics). Needed by every film.
   Montage and match cuts, multicam, documentary and long-form,
   episodic recap, bins and selects, grade-in-edit; Resolve edit page
   and Fusion, Premiere and After Effects, Final Cut as manual-depth
   references. Covers film-editor T05 to T07, T11, T17, T27, T43,
   T45, T52 to T54. Adds film-editor/frameworks/montage-and-match.md,
   resolve-edit-page.md, premiere-and-ae-reference.md,
   playbooks/documentary-edit.md, series-edit.md.
4. U-colour-pipeline-reference (about 18 topics). Needed whenever
   phone HDR, brand colour or a platform re-encode is involved.
   Camera log curve table, ACES by transform, Resolve colour
   management modes, container tag-and-flag map, Dolby Vision and HDR
   trims, tone-map operator comparison, broadcaster limits, LED and
   print colour, phone peak table; memory colours, sky and sand,
   day-for-night, colour scripts, film-look catalogue, relight, glow
   and grain. Adds colour-grading/frameworks/camera-curves.md, aces-
   transforms.md, hdr-trims-and-tonemap.md, container-tags.md,
   delivery-limits.md, memory-colours.md, looks-catalogue.md.
5. U-sound-craft-depth (about 22 topics). Every film has a voice-over.
   Dialogue premix, ADR session, spectral repair method, phase and
   masking, restoration hand-over, reverb and space, buses and
   automation, mastering chain, plugin chains, DAW references, Atmos
   and binaural detail, cinema calibration, podcast chain, file
   metadata, audio description, UAE rights tariffs, library music
   sources, synthesis and sample sources, stem separation, field
   recording, alignment, chant and singing. Adds sound-design/
   playbooks/adr-session.md, dialogue-premix.md and frameworks/
   mix-space-and-buses.md, mastering-chain.md, audio-open-tools.md,
   music-sources.md, uae-rights-tariffs.md.
6. U-compositing-craft (about 25 topics). Needed by every product
   insert and repair. Despill, core and edge mattes, roto method,
   hair, glass and smoke edges, AI matting, relight with depth, lens
   distortion, defocus, motion blur, haze, light wrap, rolling
   shutter, 3D camera solve, screen replacement, clean plates and
   temporal fill, beauty work, sky replacement, set extension, matte
   painting, volumetrics, particles and elements, crowds; Nuke,
   Fusion and Natron references. Adds compositing/frameworks/matte-
   craft-2.md, camera-match.md, playbooks/ai-matting.md, relight-
   with-depth.md, set-extension.md, element-library.md and a node-
   tools pack.
7. U-producer-money-and-development (about 20 topics). Needed for
   every quoted film and every shoot. Full line budget, contingency
   and insurance, UAE day-rate table, kill fees, casting and buy-out
   terms, stripboard, call sheet, recce and sun windows, set safety,
   DIT offload, crew hierarchy, schedule float, treatment, concept
   pitch and test, look book, series bible, monthly shoot windows,
   drone and permit lead times; wire industry-playbooks and
   motion-design into the producer. Adds film-producer/frameworks/
   budget-lines.md, uae-rate-table.md, talent-and-buyout-terms.md,
   uae-shoot-windows.md, playbooks/stripboard-and-call-sheet.md,
   recce-and-sun-windows.md, set-safety-and-offload.md, templates/
   treatment.md, look-book.md, series-bible.md.
8. U-open-generation-stack (about 10 topics). Needed for cost and
   consistency at volume. ComfyUI workflows, ControlNet and
   IP-Adapter, LoRA training with licence-safe data, self-hosted
   open video and image models, GPU hosting cost and cold starts,
   open-weights licence list, automated flicker and identity
   metrics, reproducibility and seeds, restyle drift, image-to-3D.
   Adds skills/open-generation/ (new pack) and generation-specialist/
   frameworks/generation-metrics.md.
9. U-review-method-and-language (about 14 topics). Test-case design,
   AQL tables, regression review, defect root cause, brief
   traceability, Arabic proofreading and back-translation, Gulf
   register rubric, claim substantiation, provenance verification,
   platform policy rows. Adds quality-reviewer frameworks and rows.
10. U-hearing-and-accessibility (about 6 topics). Audio description,
    photosensitivity in the editor's own pack, flash measures, text
    contrast for film, accessibility of generated media. Small, but
    legal exposure grows; do with unit 2.

## Overlaps to note when planning

- Units 1 and 2 share the new FFmpeg pack and probe scripts.
- Units 4 and 6 share OpenColorIO and OpenImageIO material.
- Units 3 and 5 share dialogue and music editing (film-editor T37,
  T38 and sound-design dialogue rows): write once, link twice.
- Unit 7 is the only one that is shoot-side; the agency generates
  first, so it can wait behind 1 to 6.

## Method and limits of this assessment

- Topic trees were written from the standard textbooks, vendor
  manuals' contents lists, delivery specifications, job descriptions
  and award criteria named in each map. They were written from
  knowledge of those sources; no source page was fetched in this
  session, so a lead check of a few syllabi is advised.
- Status was set by reading each agent's pack file lists and headings,
  searching every loaded pack for the topic's terms, and reading
  files where a count was doubtful. Not every file was read in full.
  Thin and missing marks are firmer than held marks.
- Licences of open tools are named as "check each"; none was audited.
- No pack file was changed.
