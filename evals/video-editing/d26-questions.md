# Depth questions, video-editing (unit D26)

Keys come from FFmpeg 6.1.1 runs and the filter reference (S14510 in
skills/video-editing/sources.md), read 2026-12-14.

### Q1. A script calls `highpass` with no frequency on a voice. Result?
- answer: The default is 3000 Hz, 2 poles, so the voice is stripped; a 1 kHz
  tone fell 19.4 dB. Always write f= (80 to 110 Hz for voice).
- file: skills/video-editing/dialogue-cleanup.md
- level: expert

### Q2. Does raising `afftdn` noise reduction from 12 to 40 dB help?
- answer: Little: on the test noise 12 dB gave -49.6, 40 dB -50.7, under 1 dB
  more, with more artefacts. Stay at 12 dB or less.
- file: skills/video-editing/dialogue-cleanup.md
- level: expert

### Q3. Hiss plus a 50 Hz hum 30 dB under it. Which fix first?
- answer: The hiss with `afftdn` at 12 dB and a measured floor; a notch on a
  hum that far under the noise took under 1 dB off. Fix the loudest
  first.
- file: skills/video-editing/dialogue-cleanup.md
- level: expert
- kind: selection

### Q4. Speech under 12 dB above traffic noise. What do you do?
- answer: No filter saves it; recommend a re-record or cover with text, and
  report the timecodes.
- file: skills/video-editing/dialogue-cleanup.md
- level: basic
- kind: selection

### Q5. `sidechaincompress` threshold is set to 0.05. What dB is that?
- answer: About -26 dB; the threshold is linear amplitude, not dB.
- file: skills/video-editing/mixing-and-loudness.md
- level: basic

### Q6. Voice -15.4, music -26.7, ratio 6: threshold for a 12 to 18 dB gap?
- answer: About 0.1 to 0.2 (17.7 and 13.0 dB gaps in the run); 0.05 gave 22.7.
- file: skills/video-editing/mixing-and-loudness.md
- level: expert

### Q7. A -17.8 LUFS mix goes through single-pass loudnorm to -14. Next?
- answer: Measure with a second meter: it landed at -14.7 and the filter's own
  meter read 0.3 LU away from ebur128; then correct and re-measure.
- file: skills/video-editing/mixing-and-loudness.md
- level: expert

### Q8. alimiter limit=0.89 and a -1 dBTP ceiling. Is that safe?
- answer: No: true peak read -0.6 dBFS. Set the limit about 0.5 dB lower or
  upsample and measure with true-peak metering.
- file: skills/video-editing/mixing-and-loudness.md
- level: expert

### Q9. Side-chain or transcript keyframes for a talking head with music?
- answer: Side-chain with a measured threshold when the tool has it; keyframes
  follow the words and win when the voice level varies or there is no
  side-chain.
- file: skills/video-editing/mixing-and-loudness.md
- level: expert
- kind: selection

### Q10. Two microphones on one speaker give a hollow sound. First check?
- answer: Polarity: a mono-sum test (an inverted pair read -70 LUFS against
  -31.9 in phase); flip one, then delay by 2.9 ms per metre, then
  tone.
- file: skills/video-editing/sound-finishing.md
- level: expert
- kind: selection

### Q11. What does `deesser` do with defaults?
- answer: Nothing: intensity i defaults to 0. Raise it and use s=e to hear
  what is removed.
- file: skills/video-editing/sound-finishing.md
- level: basic

### Q12. 24-bit master to a 16-bit web file, then AAC. Where does dither go?
- answer: At the 16-bit reduction only; a file going straight to a lossy
  encoder takes 24-bit with no dither.
- file: skills/video-editing/sound-finishing.md
- level: expert

### Q13. A script uses acrossfade with no duration on 48 kHz audio. Trap?
- answer: Default is 44100 samples, 0.92 s at 48 kHz, not 1 s; write d= in
  seconds.
- file: skills/video-editing/music-editing.md
- level: expert

### Q14. Two different cues joined mid-piece: which curve?
- answer: qsin (equal power); linear tri dipped 2.5 dB at the midpoint on
  uncorrelated material. Use tri only for the same material.
- file: skills/video-editing/music-editing.md
- level: expert
- kind: selection

### Q15. eq brightness=0.1 on a shot with good blacks. Result?
- answer: Blacks lift (16 to 41 in the run): brightness is a lift, not
  exposure; use gamma for mids.
- file: skills/video-editing/colour-correction.md
- level: expert

### Q16. Tint only the shadows warm without lifting blacks. Setting?
- answer: colorbalance on shadows with pl=1; without it rs=0.3 lifted the
  darkest value 16 to 30.
- file: skills/video-editing/colour-correction.md
- level: expert
- kind: selection

### Q17. Whole shot has a green cast. Tool?
- answer: White balance (temperature and tint), not a range balance move.
- file: skills/video-editing/colour-correction.md
- level: basic
- kind: selection

### Q18. HDR phone clip into an SDR social edit, people on screen. Algorithm?
- answer: mobius: it keeps colour for in-range material; hable darkens,
  reinhard flattens.
- file: skills/video-editing/colour-scopes-and-transforms.md
- level: expert
- kind: selection

### Q19. The tonemap chain in the vendor's example?
- answer: zscale to linear, tonemap, zscale to bt709, format yuv420p; tonemap
  needs linear light.
- file: skills/video-editing/colour-scopes-and-transforms.md
- level: expert

### Q20. What does tonemap desat default 2.0 do?
- answer: Turns super-highlights toward white; 0 disables; needs a colour tag.
- file: skills/video-editing/colour-scopes-and-transforms.md
- level: expert

### Q21. Deliverable must stay HDR. Tone map?
- answer: No; follow the platform's HDR rules and keep the metadata.
- file: skills/video-editing/colour-scopes-and-transforms.md
- level: basic
- kind: selection

### Q22. A series of films for one brand. Method?
- answer: Define one look once as a node or LUT; per shot only exposure and
  white balance.
- file: skills/video-editing/colour-grading.md
- level: basic
- kind: selection

### Q23. Grade before or after picture lock for a hero film?
- answer: After lock; grading earlier wastes passes.
- file: skills/video-editing/colour-grading.md
- level: expert

### Q24. Many mixed sources in a social cut: grade or correct first?
- answer: Correct and match first; a strong look only hides mismatches until
  the next cut.
- file: skills/video-editing/colour-grading.md
- level: expert
- kind: selection

### Q25. A colour-meaning claim from one source. Use?
- answer: A tendency, not a rule; test on the viewer.
- file: skills/video-editing/colour-theory.md
- level: expert

### Q26. Premium calm brief: palette approach?
- answer: Low saturation, one accent, controlled warm highlights.
- file: skills/video-editing/colour-theory.md
- level: basic
- kind: selection

### Q27. How exact is cross-correlation against a clap, and the trap?
- answer: Sample-exact in the synthetic run (0.137000 s); real speech needs a
  clear peak ratio.
- file: skills/video-editing/sync-and-multicam.md
- level: expert

### Q28. 100 ppm clock drift over an hour at 25 fps?
- answer: 0.36 s, 9 frames: measure start and end of long takes and stretch,
  not slide.
- file: skills/video-editing/sync-and-multicam.md
- level: expert

### Q29. Many angles of one event: sync angle to angle?
- answer: No; sync each to the one recorder so errors do not add.
- file: skills/video-editing/sync-and-multicam.md
- level: expert
- kind: selection

### Q30. 24 delivery asked, file is 23.976. Action?
- answer: Treat as a mismatch to resolve: 0.1 per cent is 3.6 s an hour.
- file: skills/video-editing/conform-and-interchange.md
- level: expert
- kind: selection

### Q31. How to tell a variable-rate phone clip?
- answer: r_frame_rate differs from avg_frame_rate in ffprobe; convert first.
- file: skills/video-editing/conform-and-interchange.md
- level: basic

### Q32. Mixed 24, 25, 30 and 60 sources: how to conform?
- answer: Pick the delivery rate; convert others once by true in-between frames.
- file: skills/video-editing/conform-and-interchange.md
- level: expert
- kind: selection
