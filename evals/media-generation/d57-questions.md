# Depth questions, media-generation (unit D57)

Keys come from the vendors' own pages re-read on 2026-12-14 (S17600 to
S17633 in skills/media-generation/sources.md).

### Q1. Cinema Studio 4.0 for a 1080 x 1920 master: usable?
- answer: No: its page lists 480p and 720p only, so it cannot reach the
  master; use it only for a draft the brief allows, never upscale to rescue
  it.
- file: skills/media-generation/model-parameters.md
- level: expert
- kind: selection

### Q2. Which fields must be set on Seedance 2.5 video edit?
- answer: bitrate_mode (standard or high, default high), generate_audio
  (default true) and resolution up to 1080p; it takes no duration.
- file: skills/media-generation/model-parameters.md
- level: expert

### Q3. Soul 2 style_strength: set it to 0.8 for a stronger look?
- answer: No: the request schema accepts it but it currently has no effect; do
  not set it or report it as a lever.
- file: skills/media-generation/model-parameters.md
- level: expert

### Q4. Effect length: capability page 0.1 s, API page 0.5 s. Which?
- answer: The stricter, 0.5 to 30 seconds; the page also prices 40 credits a
  second once a length is set.
- file: skills/media-generation/model-parameters.md
- level: basic

### Q5. Which ElevenLabs music model_id is set, and why not the default?
- answer: music_v2_5: the API default is music_v1, deprecated, removed 31
  January 2027.
- file: skills/media-generation/model-parameters.md
- level: basic

### Q6. Two attempts collide after a timeout: how is a double charge avoided?
- answer: Send an Idempotency-Key per attempt; repeating the same key and body
  returns the original request id without a new charge; a changed body returns
  422.
- file: skills/media-generation/model-parameters.md
- level: expert

### Q7. A real pack must move, 1080p vertical master. Which model?
- answer: Seedance 2.0 image to video from the client photograph at 1080p,
  audio off; not Cinema Studio (720p ceiling) and not text to video.
- file: skills/media-generation/choosing-models.md
- level: expert
- kind: selection

### Q8. Two models fit a shot. Tie-break order?
- answer: The one whose own guide covers the input type, then the cheaper
  estimate, then the series' earlier model.
- file: skills/media-generation/choosing-models.md
- level: basic

### Q9. Why is 4K never chosen by default?
- answer: It is chosen only when the brief asks in writing; a larger file adds
  cost, not detail, past the destination ceiling.
- file: skills/media-generation/choosing-models.md
- level: basic

### Q10. Preflight row 9: when is "pack" the parameters source?
- answer: Only when the host supplied no list; the sheet then carries the pack
  date (2026-12-14 for this file) and a stale date stops the step.
- file: skills/media-generation/preflight.md
- level: expert

### Q11. A cheap single still: skip preflight rows A to D?
- answer: No; the list costs minutes and a wasted attempt costs budget.
- file: skills/media-generation/preflight.md
- level: basic
- kind: selection

### Q12. Which route keeps a real label true: reference or image to video?
- answer: Image to video from the photograph; reference generation redraws the
  subject and the label may drift.
- file: skills/media-generation/product-fidelity.md
- level: expert
- kind: selection

### Q13. Does any vendor page state how well a model keeps a label?
- answer: No; the frames decide on every attempt, gate 3.
- file: skills/media-generation/product-fidelity.md
- level: basic

### Q14. Grok Image 2.0 reference limits?
- answer: Up to 10 image references, one image returned, quality low or
  medium, 1k or 2k.
- file: skills/media-generation/references-consistency.md
- level: basic

### Q15. Seedance 2.0 reference arrays: limits and one trap?
- answer: Images 1 to 9, videos 1 to 3, audio 1 to 3; audio alone is refused
  and the arrays must not be mixed with image_url or end_image_url.
- file: skills/media-generation/references-consistency.md
- level: expert

### Q16. A series needs the same face: model, seed, reference choices?
- answer: Same model, seed where it exists (Soul 2), same reference set and
  style sentence; never promise identical results.
- file: skills/media-generation/references-consistency.md
- level: expert
- kind: selection

### Q17. Sheet field has no value for a model's seed: what is written?
- answer: "none in its schema", never blank.
- file: skills/media-generation/request-sheet.md
- level: basic

### Q18. A template route is chosen: what does the sheet hold?
- answer: The header only, with zero calls, so the choice not to generate is
  recorded.
- file: skills/media-generation/request-sheet.md
- level: expert
- kind: selection

### Q19. Why is v2 not left as the sound-effect default?
- answer: The API default eleven_text_to_sound_v2 is deprecated and removed 1
  March 2027; set eleven_text_to_sound_v3.
- file: skills/media-generation/sound-and-music.md
- level: basic

### Q20. output_format for music at auto?
- answer: mp3_48000_192 on v2 models, mp3_44100_128 on v1.
- file: skills/media-generation/sound-and-music.md
- level: expert

### Q21. A 20 s bed under speech: route and fields?
- answer: Prompt route, model music_v2_5, music_length_ms 20,000,
  force_instrumental true; force_instrumental works only with a prompt.
- file: skills/media-generation/sound-and-music.md
- level: expert
- kind: selection

### Q22. Eight bars at 96 BPM in 4/4: music_length_ms?
- answer: 8 x 4 x 60 / 96 = 20 seconds, so 20,000.
- file: skills/media-generation/sound-and-music.md
- level: expert

### Q23. One bed, six effects, a room tone: how many pieces, if over budget?
- answer: Eight pieces; use licensed library effects and generate only the
  gaps.
- file: skills/media-generation/sound-finish.md
- level: expert
- kind: selection

### Q24. Is a music bed alone a finished sound layer?
- answer: No; hold the piece and name the missing layers.
- file: skills/media-generation/sound-finish.md
- level: basic

### Q25. Kling O3 video edit: source limits and default mode?
- answer: One source video 3 to 15.5 s, at most 200 MB, up to four images and
  four elements; mode default pro, so set it.
- file: skills/media-generation/transformations.md
- level: expert

### Q26. Genjutsu object swap input limit that fails small clips?
- answer: Source at least 4 s and at least 409,600 pixels per frame, 1 to 8
  images.
- file: skills/media-generation/transformations.md
- level: expert

### Q27. A real product needs a new background: paid redraw?
- answer: No; composite the real photograph; a redraw changes the product.
- file: skills/media-generation/transformations.md
- level: basic
- kind: selection

### Q28. Which Seedance field is never sent on video edit?
- answer: duration; the output follows the source.
- file: skills/media-generation/transformations.md
- level: basic

### Q29. Plate for a renderer overlay: camera?
- answer: Fixed, unless the renderer applies the same move to the overlay.
- file: skills/media-generation/video-from-image.md
- level: expert

### Q30. Extend duration range on Seedance 2.5?
- answer: 4 to 30 seconds, default 5.
- file: skills/media-generation/video-from-image.md
- level: basic

### Q31. Five shots from one start image: one multi-shot call or five clips?
- answer: One call when shots share scene and start image (a failed shot fails
  the call); separate clips when scenes differ.
- file: skills/media-generation/video-from-image.md
- level: expert
- kind: selection

### Q32. Does the Veo guide want speech written in quotation marks?
- answer: It advises against quotation marks, using a colon after the speaker,
  to stop text being rendered.
- file: skills/media-generation/video-from-text.md
- level: expert

### Q33. Which model's guide starts subject, movement, scene?
- answer: Kling; Seedance starts from subject, action, scene, lighting,
  camera, style, quality, then constraints.
- file: skills/media-generation/video-from-text.md
- level: basic

### Q34. A product shot is requested as text to video: accepted?
- answer: No; text to video is for mood plates with no product; a product
  starts from the client photograph.
- file: skills/media-generation/video-from-text.md
- level: basic
- kind: selection

