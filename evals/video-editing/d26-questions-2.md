# Depth questions, video-editing, part 2 (unit D26)

Keys come from FFmpeg 6.1.1 runs and the filter reference (S14510 in
skills/video-editing/sources.md), read 2026-12-14.

### Q33. drawtext with text_shaping=0 on Arabic. What appears?
- answer: Unjoined, reversed letters (the run's PSNR was 12.4 dB); keep
  shaping at 1, the default.
- file: skills/video-editing/arabic-titles.md
- level: expert

### Q34. Timed bilingual captions for a phone ad: drawtext or ASS?
- answer: ASS or SRT burned through libass, one line per language; drawtext
  for one title card.
- file: skills/video-editing/arabic-titles.md
- level: expert
- kind: selection

### Q35. Title shows empty boxes for the Arabic. Cause?
- answer: The font lacks Arabic glyphs; use the brand's Arabic face; do not
  substitute Latin.
- file: skills/video-editing/arabic-titles.md
- level: basic

### Q36. silencedetect with defaults on a 1.5 s pause?
- answer: Finds nothing: default duration is 2 s and tolerance -60 dB; set
  both from the room tone.
- file: skills/video-editing/diagnosis-sound.md
- level: expert

### Q37. Detect clipping in a voice track. Tool and reading?
- answer: astats peak count per channel; over about 0.1 per cent or runs of 4
  is clipping.
- file: skills/video-editing/diagnosis-sound.md
- level: basic
- kind: selection

### Q38. Hum or hiss suspected: which tool?
- answer: Spectrum or afftdn om=n, not silence detection.
- file: skills/video-editing/diagnosis-sound.md
- level: expert
- kind: selection

### Q39. blackdetect defaults and a 1.5 s black gap?
- answer: Missed (default 2.0 s); use d=0.1 to 0.5 for a spot.
- file: skills/video-editing/diagnosis-picture.md
- level: expert

### Q40. cropdetect returns 320:176 for 30 px bars on 240 high. Why?
- answer: round defaults to 16; use round=2 for exact even sizes.
- file: skills/video-editing/diagnosis-picture.md
- level: expert

### Q41. A deliberate black cut is flagged. Fault?
- answer: No: detectors flag, a person judges against the brief.
- file: skills/video-editing/diagnosis-picture.md
- level: basic
- kind: selection

### Q42. xfade offset equals the first clip's length. Result?
- answer: Second clip lost (3.07 s in the run); offset is at most length minus
  duration.
- file: skills/video-editing/motion-numbers.md
- level: expert

### Q43. zoompan on a vertical still with no s or fps. Output?
- answer: 1280 x 720 at 25 fps by default; write s and fps.
- file: skills/video-editing/motion-numbers.md
- level: expert

### Q44. Cut between two shots of one scene: transition?
- answer: A hard cut; xfade only for a time jump.
- file: skills/video-editing/motion-numbers.md
- level: basic
- kind: selection

### Q45. A price line on screen: animate it?
- answer: No: static, held to the reading time.
- file: skills/video-editing/motion-and-titles.md
- level: basic
- kind: selection

### Q46. Title over a busy shot. Check?
- answer: Contrast on the worst frame; add a soft shadow or band.
- file: skills/video-editing/motion-and-titles.md
- level: expert

### Q47. Average shot length by script: dissolves in the edit?
- answer: Dissolves are not flagged at normal thresholds; use the edit list.
- file: skills/video-editing/rhythm-by-format.md
- level: expert

### Q48. Scene threshold 0.1 against 0.4 on hard cuts?
- answer: 0.1 added a false hit at 9.03 s; use 0.4 and confirm against the
  paper edit.
- file: skills/video-editing/rhythm-by-format.md
- level: expert
- kind: selection

### Q49. Testimonial film: fast or slow ASL?
- answer: Slow: longer holds on faces, cut on the breath.
- file: skills/video-editing/rhythm-by-format.md
- level: basic
- kind: selection

### Q50. Late client change after lock: first question?
- answer: What it moves; a trim is cheap, a reorder costs sound and colour.
- file: skills/video-editing/cut-stages.md
- level: expert
- kind: selection

### Q51. Cleaner take or better performance?
- answer: An unfixable flaw outranks performance; a fixable one does not.
- file: skills/video-editing/choosing-takes.md
- level: expert
- kind: selection

### Q52. A cut removes a hedge that keeps a claim true.
- answer: Restore it; accuracy outranks pace.
- file: skills/video-editing/storytelling.md
- level: expert

### Q53. Script did not survive the shoot: order?
- answer: By the story sentence, not the shoot order.
- file: skills/video-editing/structure.md
- level: expert
- kind: selection

### Q54. A long piece for a short slot: how?
- answer: Cut the topic, not the pace.
- file: skills/video-editing/long-form.md
- level: basic
- kind: selection

### Q55. Hero film: grade before lock?
- answer: No: after lock.
- file: skills/video-editing/colour-grading.md
- level: basic
