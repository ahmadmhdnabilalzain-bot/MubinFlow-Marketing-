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
- answer: No: detectors only flag; judge against the brief.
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

### Q54. Six second advert: how many ideas?
- answer: One idea, 2 to 4 shots, brand by second 1.
- file: skills/video-editing/rhythm-by-format.md
- level: basic
- kind: selection

### Q55. Hero film: grade before lock?
- answer: No: after lock.
- file: skills/video-editing/colour-grading.md
- level: basic

### Q54. anoisesrc with no amplitude. Level?
- answer: Default 1.0: pink read -14.7 LUFS, -2.3 dBFS peak; always set a=.
- file: skills/video-editing/sound-design.md
- level: expert

### Q55. sine default rate and level?
- answer: Rate 44100 and amplitude 1/8 (-18.1 dBFS peak); write r=48000.
- file: skills/video-editing/sound-design.md
- level: expert

### Q56. A 55 Hz hit reads -16.9 LUFS next to a -15 LUFS voice. Fix?
- answer: Accents sit 6 to 10 dB under speech by short-term loudness; lower
  and re-measure.
- file: skills/video-editing/sound-design.md
- level: expert
- kind: selection

### Q57. Branded sound for a client: synthesise it?
- answer: No: licence or compose for identity; synthesised accents are polish.
- file: skills/video-editing/sound-design.md
- level: basic
- kind: selection

### Q58. A piece with no voice: bed approach?
- answer: Synthesised or licensed bed with designed hits cut to the beat grid.
- file: skills/video-editing/music-led-and-synthesised-sound.md
- level: basic
- kind: selection

### Q59. A fix after a failed item. What is re-run?
- answer: The item and everything after it in the order by cost.
- file: skills/video-editing/final-check.md
- level: basic

### Q60. Grade note for a series: what to name?
- answer: The look once and each shot's offsets.
- file: skills/video-editing/artifacts-look-and-titles.md
- level: basic

### Q61. Client revision: overwrite the sheet?
- answer: No: new version, say what changed.
- file: skills/video-editing/artifacts-look-and-titles.md
- level: basic
- kind: selection

### Q62. Bilingual title sheet?
- answer: One per language with shared timing.
- file: skills/video-editing/artifacts-look-and-titles.md
- level: expert

### Q63. Broadcast spot: first line of the delivery sheet?
- answer: The broadcaster's own spec; its text wins.
- file: skills/video-editing/artifacts-sound-and-delivery.md
- level: expert
- kind: selection

### Q64. Re-export after a fix: reuse the check report?
- answer: No: make a new one from the measured file.
- file: skills/video-editing/artifacts-sound-and-delivery.md
- level: basic

### Q65. Social piece: which sheets?
- answer: Mix sheet, delivery sheet and check report.
- file: skills/video-editing/artifacts-sound-and-delivery.md
- level: basic

### Q66. Many takes of one shot: how many to review?
- answer: Sample three, decide on the rule order, stop.
- file: skills/video-editing/choosing-takes.md
- level: expert
- kind: selection

### Q67. No clean take of a line?
- answer: Build from two takes at a pause or cover with a cutaway.
- file: skills/video-editing/choosing-takes.md
- level: expert

### Q68. Food brief: colour meaning or accuracy?
- answer: Accuracy: keep product and skin natural.
- file: skills/video-editing/colour-theory.md
- level: basic
- kind: selection

### Q69. Montage or parallel cutting?
- answer: Montage for time passing; parallel where two lines meet.
- file: skills/video-editing/cut-stages.md
- level: expert
- kind: selection

### Q70. Social cut: how many stages?
- answer: One pass for assembly and rough, fine cut, lock.
- file: skills/video-editing/cut-stages.md
- level: basic

### Q71. Paid spot: skip an item that passed last time?
- answer: No: every item, with evidence rules.
- file: skills/video-editing/final-check.md
- level: expert
- kind: selection

### Q72. Social piece: which items?
- answer: Picture, sound and delivery; broadcast items only if a spec asks.
- file: skills/video-editing/final-check.md
- level: basic

### Q73. Two inputs disagree: which to believe?
- answer: The measured one over the described one; say so.
- file: skills/video-editing/inputs.md
- level: expert
- kind: selection
