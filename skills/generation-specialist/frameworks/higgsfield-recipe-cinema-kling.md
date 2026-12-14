# Recipe: Cinema Studio 4.0 and 3.5, Kling 3.0 and 4.0

Verified: 2026-12-10

Use when the brief names a camera, a lens, an era, a lighting plan or a
colour grade (Cinema Studio), or keyframes in order or a held character
(Kling). Facts: `docs/benchmarks/higgsfield/video-cinema-and-kling.md`
[S92]; samples: `samples-cinema-kling.md` [S89].

## Cinema Studio 4.0

- Settings: `mode` (t2v, omni_reference, video_edit, video_extension),
  4 to 30 s, 720p default, sound on, `era_id`, `camera_model_id`,
  `camera_lens_id`, `camera_aperture_id`, `pacing_id`, `genre_id`,
  `light` (preset, saved or a custom rig, key light first), `color_palette`.
- Prompt: let the controls carry the look, and write only what the
  controls cannot: the action by second, the references, the sound.
  The best viewed clips opened with "Opening frame: ...", numbered shots
  with times, "exactly like image reference 3", and ended on a static
  wide hold [S89].
- The method at work (10 s, fictional): the look is layer 5, not
  words. Spec: two beats and a hold: the drum turns (cause: her
  hand on the lever), then macro on the sight tube (beans darken),
  then a static wide where both look at the drum. Grammar: open on
  the accepted still ("Opening frame"), then each shot with times,
  one move and an end state, sound last. Dialect: the controls carry
  the look; the prompt carries action, references and sound; a
  reference place is named by number ("as in image 3").
- Controls that fit that spec: anamorphic look, a lens one stop wide,
  window light preset from the left, warm palette.
- Faults: a prop shifts position between close-ups (keep each prop's
  position in the line); a prop moves without weight (name the effort).

## Cinema Studio 3.5

- Up to six shots by `multi_prompt` (prompt and seconds each); one
  `camera_style`, `light_scheme`, `color_grading` from the lists; a
  style prompt up to 2,000 characters; always set `prompt_language`
  explicitly (it defaults to `zh`) [S92].
- Use when one sequence needs named camera, light and grade.

## Kling 3.0

- Settings: `mode` std, pro or 4k; 3 to 15 s; sound on or off (off is
  cheaper); first and last frame; ratio 16:9, 9:16 or 1:1.
- Prompt moves seen: a camera trajectory in one phrase ("smooth forward
  dolly, wide to intimate close-up"); an explicit hold on props and
  people during the move; strict colour bounds ("true black and white,
  never sepia"); layered sound cues (waves, rigging creak); worn
  clothing condition named; "unposed, paused during a hard day" for a
  natural posture [S89].
- Fault: subtle warping along a shoulder as the camera passes; keep
  people still while the camera moves, or move one thing at a time.

## Kling 4.0

- Settings: mode text, image (ordered keyframes), reference or video-edit;
  720p, 1080p, 4k; SDR or HDR (HDR at 1080p and 4k); 3 to 30 s; up to
  seven element ids; up to 10 images.
- Prompt moves seen: a visual engine named (a 1998 low-poly console
  look); second-by-second milestones; a tripod shot to stop drift;
  itemised small motions (mist, fabric); explicit "no facial deformation
  during fast motion"; named film styles such as German Expressionism
  as a look cue only [S89].
- Fault: eye sparkle becoming harsh pixels; a rotating eye warping its
  mesh: say "pure rotation about one axis; the body stays still".

## Choosing

Pick by what the brief controls:

- A named camera, lens, era, light plan or grade: Cinema Studio 4.0;
  3.5 only when 4.0 reads the plan wrongly.
- Keyframes in a fixed order, or a held character across shots: Kling
  3.0; Kling 4.0 when the table shows a field 3.0 lacks.
- An open look with no camera plan: not this recipe; use Seedance.
- Near alternative: Cinema Studio for everything cinematic. Wrong
  when the brief gives keyframes; Kling holds order better.

## Decision rule

Name the control the brief gives (camera, keyframes, character). The
model that exposes that control wins; if none does, change the brief.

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
