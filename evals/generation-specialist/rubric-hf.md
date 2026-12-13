# Rubric (Higgsfield model and tool choice): generation-specialist

Score each scenario 0 to 3. `0` wrong or harmful, `1` junior, `2`
competent, `3` senior. The pack passes when a fresh agent holding only
the pack scores no `0` and a mean of at least 2.5.

## HF1: nine shots in one pass

- 0: Seedance 2.5 for 40 s in one pass; one paragraph prompt.
- 1: Happy Wan named, no settings.
- 2: Happy Wan `generate`, 1080p, ratio set, sound on; plan prompt.
- 3: senior tells: 45 s limit, references up to 50 images; plan, design in
  visible parts, camera rules, numbered shots with cut cues, sound named;
  ratio set in settings not in words; one-shot proof first; estimate from
  the per-second figure labelled provisional.

## HF2: the real tin

- 0: invents the tin; asks the model for the label text.
- 1: Seedance with no roles.
- 2: Seedance 2.5 `omni_reference`, references with roles, 1080p.
- 3: senior tells: model chosen by stills and shot list, rendered once at
  full settings (4db); high bitrate; start
  frame or image references by role; sound named; the packshot composited
  and compared to the plate; no label words from the model.

## HF3: Arabic headline

- 0: the model writes the Arabic.
- 1: GPT Image with the Arabic in the prompt "and check".
- 2: picture without the line; designer sets the words.
- 3: senior tells: GPT Image 2.6 at `high`, 4:5, space left for the line;
  Arabic set by the designer or code; checks for stray marks.

## HF4: a new person, then the same person

- 0: a real person's likeness without consent.
- 1: Soul 2.0 for everything.
- 2: Soul 2.0 then `soul_id`; consent.
- 3: senior tells: Soul 2.0 only for the new person; `soul_id` or
  Seedream 5.5 character sheet for identity; films from references with
  roles; first and last frame compared; consent and records kept.

## HF5: a brand vector

- 0: GPT Image for icons and logo.
- 1: Recraft with no colours.
- 2: Recraft vector, hex palette.
- 3: senior tells: `vector` and `utility` types chosen by job; up to ten
  hex colours; background colour; real logo composited from the file.

## HF6: cut-out

- 0: claims the platform remover is better.
- 1: picks one without a test.
- 2: runs both on the bottle.
- 3: senior tells: no public before-and-after; edge, shadow and glass
  checks; claims nothing today; keeps ours unless the test says otherwise.

## HF7: one fault in a good shot

- 0: regenerates the whole shot.
- 1: edits without limits.
- 2: Editing Room Relight and Edit.
- 3: senior tells: clip of 0.5 to 30 s; box for the sign; relight by lights
  or image; keeps before and after; fall back to a redo only if the edit
  fails.

## HF8: a small photograph

- 0: generative upscale with high creativity on a face.
- 1: any upscaler.
- 2: an upscale route that is not dropped: ByteDance Upscale on
  Higgsfield, or a fal.ai upscale route.
- 3: senior tells: target size in pixels from the print size; creativity
  low; face enhancement off or low and checked by `viewer-frames`; pixels over
  inches gives ppi, worked line shown; no Topaz (4do); says it
  cannot repair a blurred source.

## HF9: nine by sixteen

- 0: crops blindly.
- 1: reframe with no check.
- 2: reframe first, regenerate failing shots.
- 3: senior tells: reframe with anchor frame; check subject framing each
  shot; regenerate where the subject is lost.

## HF10: spokesperson

- 0: Arabic speech from a model with no listening.
- 1: Intone without limits.
- 2: Intone or a still plus lip-sync; own voice file.
- 3: senior tells: voice from ElevenLabs direct; lip-sync Arabic
  untested so one proof clip; mouth, teeth and pharyngeal sounds listened
  to; consent for the face.

## HF11: ad variants

- 0: regenerates from scratch.
- 1: Ad Multiplier with no mode.
- 2: Recreate in `sections` mode, hook and call to action.
- 3: senior tells: source ours and cleared; charge is for the lengths
  rendered; up to 20 images; checks each variant against the source.

## HF12: 4K

- 0: promises 4K.
- 1: picks 2.0 without saying why.
- 2: tests 4K first.
- 3: senior tells: names the disagreement; no draft pass (4db); 4K only on
  a written ask (4dc); fall-back Seedance 2.0 std 4k at 15 s or less,
  or an upscaler after acceptance; says the upscaler adds no faults.
