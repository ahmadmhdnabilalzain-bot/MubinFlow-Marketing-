# Depth questions, video-editing (unit D57)

Keys come from the vendors' and issuing bodies' own pages re-read on
2026-12-14 (S17650 to S17662 in skills/video-editing/sources.md).

### Q1. YouTube export: GOP setting?
- answer: Closed GOP, a GOP of half the frame rate (12 frames at 24 fps), High
  Profile, 2 consecutive B frames, CABAC, 4:2:0 (page read 14 December).
- file: skills/video-editing/export-and-delivery.md
- level: expert

### Q2. A file plays locally but fails to process on upload: first two checks?
- answer: Edit lists present and the moov atom at the end; the platform asks
  for no edit lists and the moov atom at the front.
- file: skills/video-editing/export-and-delivery.md
- level: expert

### Q3. A 24 fps film is asked for at 30 fps for one platform. Action?
- answer: Do not convert; export at the recorded rate, which the platform
  recommends; fix mixed rates once at conform.
- file: skills/video-editing/export-and-delivery.md
- level: basic
- kind: selection

### Q4. Which audio codecs does the major video platform accept on upload?
- answer: AAC-LC, Opus or Eclipsa Audio, stereo or stereo plus 5.1, 48 kHz.
- file: skills/video-editing/export-and-delivery.md
- level: basic

### Q5. SDR colour tags for social upload?
- answer: BT.709 primaries, transfer and matrix, limited range, 4:2:0;
  BT.709-6 is in force.
- file: skills/video-editing/export-and-delivery.md
- level: basic

### Q6. Two-pass or quality-targeted for a social export with no size limit?
- answer: Quality-targeted with a rate cap; two-pass only for a size or bit-
  rate ceiling.
- file: skills/video-editing/export-and-delivery.md
- level: expert
- kind: selection

### Q7. EBU R 95 safe areas?
- answer: Action safe 3.5 per cent and graphics safe 5 per cent at each edge.
- file: skills/video-editing/export-and-delivery.md
- level: expert

### Q8. A phone-shot 4K HEVC clip on a slow laptop: edit how?
- answer: On proxies with the originals' names and timecode; colour and final
  export from the originals.
- file: skills/video-editing/media-management.md
- level: expert
- kind: selection

### Q9. Can colour be judged on proxies?
- answer: No; the Frame.io guide says proxies suit basic correction only.
- file: skills/video-editing/media-management.md
- level: basic

### Q10. Card clearing rule?
- answer: Only after a checksum copy matches and three copies on two media,
  one off site, exist.
- file: skills/video-editing/media-management.md
- level: basic

### Q11. A one-day shoot on a fast machine: proxies?
- answer: No; edit the originals; proxies add a step and a relink risk.
- file: skills/video-editing/media-management.md
- level: expert
- kind: selection

### Q12. Why are Audition and Pro Tools control names marked unverified?
- answer: Adobe and Avid help pages refused automated reads on 10 and 14
  December; confirm on the desk.
- file: skills/video-editing/daw-control-names.md
- level: basic

### Q13. May a hand-over cite an Audition menu path from this file?
- answer: Not before checking the version on the desk; the target and true-
  peak limit come from the destination.
- file: skills/video-editing/daw-control-names.md
- level: expert
- kind: selection

### Q14. Gamma figure in the BT.1886 formula and the working figure used?
- answer: The formula carries black-level terms with gamma 2.404; 2.4 is the
  working figure.
- file: skills/video-editing/artifacts-look-and-titles.md
- level: expert

### Q15. What is the flashing rule the final check applies?
- answer: More than three flashes in any one-second period over more than 25
  per cent of the displayed area (BT.1702-3).
- file: skills/video-editing/final-check.md
- level: expert

### Q16. Without a flash count, may flashing pass?
- answer: No; write not checked: sampled frames cannot count flashes.
- file: skills/video-editing/final-check.md
- level: basic
- kind: selection

### Q17. What does iZotope's page give for clashing instruments?
- answer: Frequency masking, solved by complementary EQ, side-chain ducking
  and panning.
- file: skills/video-editing/music-led-and-synthesised-sound.md
- level: basic

### Q18. Selects log versus paper edit: which first?
- answer: The selects log; the paper edit follows from it.
- file: skills/video-editing/artifacts-picture.md
- level: expert
- kind: selection

### Q19. EDL check for a 100 per cent event?
- answer: rec_out minus rec_in equals src_out minus src_in in frames.
- file: skills/video-editing/artifacts-picture.md
- level: expert

### Q20. A client says "make it faster": ready to send?
- answer: No; give the shot length and the change as a number with a range.
- file: skills/video-editing/feedback-notes.md
- level: basic

### Q21. Measurement and viewer disagree in a note?
- answer: The measurement wins and the note says so.
- file: skills/video-editing/feedback-notes.md
- level: expert

### Q22. Variant test: how many changes per variant?
- answer: One thing in the first 3 seconds, two to four variants and a
  control.
- file: skills/video-editing/variants-and-sound-off.md
- level: basic
- kind: selection

### Q23. Sound-off edit: what must carry the claim?
- answer: Every claim, number and offer appears as text or unambiguous
  picture; the hook is not speech alone.
- file: skills/video-editing/variants-and-sound-off.md
- level: expert

### Q24. loudnorm and ebur128 disagree by 0.3 LU: ship?
- answer: Report both and verify with a third meter before sending.
- file: skills/video-editing/library/h9/index.md
- level: expert
- kind: selection

