# Recipe: MAGI-2, MiniMax H3, Kling Turbo, Veo, FLUX, Grok, Wan

Verified: 2026-12-10

The worked examples here (a copper roaster, a barista, an apron, dented
rims) show the shape of a spec. They are not defaults: take every prop,
colour and detail from the client's own brief and pictures.

Use when the job is not the Seedance or Happy Wan kind: a stylised
piece (shadow, paper, ink), a drone walk-through, a short sound-led
shot, a storyboard. Facts: `docs/benchmarks/higgsfield/video-other-models.md`
[S92]; samples: `samples-other-video.md` [S89]. Where a model has one
or two public samples the entry says so: treat those as hints and settle
the plan free (stills, storyboard); no test clip.

## MAGI-2 (10 samples viewed)

- Settings: 1080p only, 4 to 30 s, sound on, `seed` for a repeat,
  `enhance_prompt` off for exact wording; references up to 10 images.
- Moves seen: background shadow silhouettes for combat (hides body
  deformation); static calm close-ups against wide action; one
  accent colour on one prop (a red yarn linking beats); references for
  faces; "snappy held poses on twos, quick transitions on ones" for 3D
  animation pacing; clear limb roles so the silhouette reads [S89].
- Fault: mild clipping of legs and thin props; slides on soft ground.
- Pick when: a repeatable seed at 1080p. Never for: a draft.

## MiniMax H3 (10 samples viewed)

- Settings: 2K, 4 to 15 s, batch 1 to 4; first and last frame.
- Moves seen: a palette lock ("sepia monochrome with one deep crimson
  accent"); material rules for 2D-in-3D paper cut-outs ("flat cut-out
  figures, no 3D rendering"); shot windows (SHOT 1, 0 to 2 s) with hard
  cuts; tactile materials (torn layered paper, letterpress) [S89].
- The method at work (10 s, fictional): the sample's idea is a palette
  lock, a fixed beat and one sound per material (layers 2 and 3),
  not its words. Spec: one accent (copper) on cream and charcoal; flat
  paper figures, nothing in 3D (what holds); a cut every 3 s; three
  shots (a cut-out cup slides, a close of paper steam, a wide of a
  counter filling with cups, one copper); sound: paper rustle, a soft
  bell; no words. Grammar: look and holds first, then shot windows,
  then sound and exclusions. Dialect: MiniMax H3 reads shot windows
  with seconds; set 2K and the ratio in fields.
- Faults: warping where tiles multiply; feet clipping planks; a box
  floating on landing. Keep multiplication small and slow.

## Kling 3.0 Turbo and Hailuo (drone and tour shots)

- Turbo (6 samples): 720p or 1080p, 3 to 15 s, one start frame. The
  strong property-style prompts described an FPV flight step by step:
  "descends along the facade, levels at head height, glides over the
  pavement past guests, flies through the glass entrance", a 14 mm
  lens, a steady horizon, warm interior light against cool blue-hour
  exterior [S89].
- Use for: walk-throughs of a real place only when the start frame is
  the real photograph; label the clip as an illustration.
- Fault: flicker on candle highlights; a stray artefact in a corner.

## Veo 3.1 (1 sample)

- 4, 6 or 8 s, 16:9 or 9:16, one start image. The one viewed prompt began
  "No subtitles. No captions. No music.", held a steady eye-level
  medium-wide shot, named the golden-hour light and a natural soundscape
  (water on the hull, fabric in a breeze) [S89].
- Pick when: a short shot whose sound matters. Fault: stiff arm.

## FLUX 3 Video (2 samples)

- A trailer prompt named place and time ("Long Beach, pre-dawn"), a
  teal and steel grade, 35 mm grain, an anamorphic feel, and paired each
  camera move with a sound cue per time segment [S89].
- Fault: morphing on car door geometry. Pick when: ordered storyboard
  frames or a continuation.

## Grok Video 1.5 Lite (2 samples), Wan 3.0 (1), Gemini Omni (0)

- Grok Lite: a start frame plus a named retro look (90s cel animation,
  VHS grain), motion isolated to small parts (pupil reflection, hair
  strands), two-tone light. Fault: micro-zoom barely visible.
- Wan 3.0: the one sample named stadium floodlights with mist, a
  character's proportions and "low-angle action tracking, quick cuts".
- Gemini Omni Flash: no public sample found; use the facts file; a plan names it
  only with a dated source, never a test clip.

## Choosing

Pick the family by the one thing it does best in the samples:

- MAGI-2 or MiniMax H3: when the spec fits their rows and Seedance
  has failed on the same shot twice.
- Kling 3.0 Turbo or Hailuo: drone and tour shots, fast and cheap.
- Veo 3.1: when native sound in one pass matters.
- FLUX 3 Video, Grok, Wan 3.0, Gemini Omni: only with a fresh test
  on one asset; samples are few (some zero).
- Near alternative: the default film model. Right unless a row above
  names a specific reason.

## Decision rule

Where the samples are fewer than five, treat the row as a hint and
test one asset before the plan names the model.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
