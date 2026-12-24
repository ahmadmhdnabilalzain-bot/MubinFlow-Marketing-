# Questions: film editor, unit M10 (premix to flash check)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### M1 What do `afftdn`'s `nr` and `nf` options set, and what are the ranges?
`nr` is the noise reduction in dB (0.01 to 97, default 12); `nf` is the
noise floor in dB (-80 to -20, default -50).
`film-editor/library/m10/dialogue-premix.md` [S10900]

### M2 In what order do you do a dialogue premix?
Fix the joins with room tone, cut rumble, treat hum, denoise, remove
clicks, then level.
`film-editor/library/m10/dialogue-premix.md`

### M3 (expert) In the run, how much did `afftdn nr=30` improve on `nr=12`,
  and what do you conclude?
About 1.6 dB (-65.6 against -64.0 dB) on a test signal; on real speech
that extra reduction costs the voice, so keep 12 and listen.
`film-editor/library/m10/dialogue-premix.md`

### M4 Why denoise only after the join fix?
Denoise first and the noise print changes at every edit.
`film-editor/library/m10/dialogue-premix.md`

### M5 What did `adeclick` do to four clicks peaking at -0.9 dBFS in the run?
It lowered the peak to about -28.5 dBFS, by interpolating the samples.
`film-editor/library/m10/dialogue-premix.md` [S10900]

### M6 How long is one bar at 120 BPM in 4/4, and 16 bars?
2.000 s and 32.000 s.
`film-editor/library/m10/music-fitting.md`

### M7 (expert) A 32 s track must fit 30 s by tempo alone. What factor and
  BPM, and what limit applies?
Factor 1.0667, 128 BPM from 120. Up to about 5 per cent is safe without
a listen; above 8 per cent pitch-sensitive material changes audibly.
`film-editor/library/m10/music-fitting.md` [S10900]

### M8 Two `acrossfade` joins of 0.25 s on three sections totalling 32 s
  of music. What length results?
31.50 s: each crossfade removes its own length.
`film-editor/library/m10/music-fitting.md`

### M9 (selection) A 29 s track and a 30 s cut: bar edit, loop or tempo?
Tempo, under about 5 per cent (3.4 per cent here). A bar edit would
cut 2 s or add more, and a loop repeats a lead line.
`film-editor/library/m10/music-fitting.md`

### M10 Which scaler scored highest on the synthetic test, and why not trust it?
Nearest neighbour (35.93 dB); the pattern has hard flat edges and no
texture, so PSNR is only a regression check.
`film-editor/library/m10/upscale-and-interpolate.md`

### M11 (expert) Order three `minterpolate` modes by closeness to the true
  50 fps frames in the run.
mci (33.76 dB), blend (31.92), dup (29.77); mci took about 2.1 s against
0.25 s.
`film-editor/library/m10/upscale-and-interpolate.md`

### M12 (selection) A generated clip with a visible logo is 720p and the
  delivery is 1080p. Plain resize, model upscale or regenerate?
A plain resize to 1080p (or regenerate). No generation upscaler is used
on a film; a model adds invented detail on a logo.
`film-editor/library/m10/upscale-and-interpolate.md`

### M13 When is a stream-copy cut not exact?
It lands on the nearest key frame; re-encode that clip for an exact in.
`film-editor/library/m10/ffmpeg-for-the-edit.md`

### M14 What does `silencedetect` log?
Start and end times of spans at or below a noise level for a minimum
duration.
`film-editor/library/m10/ffmpeg-for-the-edit.md` [S10900]

### M15 (selection) 40 language versions of one spot with the same
  titles: seat, FFmpeg or scripted cut?
FFmpeg or MoviePy by list. A seat repeats clicks 40 times.
`film-editor/library/m10/tool-route-choice.md`

### M16 What is the first action a C2PA claim must carry?
`c2pa.created` or `c2pa.opened`.
`film-editor/library/m10/content-credentials-handoff.md` [S10904]

### M17 (expert) Why does a re-encode break a manifest, and what do you do?
The manifest has a hard binding (a `c2pa.hash.*` assertion) to the
content bytes; changed bytes no longer match. Keep the record in the cut
note and sign once, last.
`film-editor/library/m10/content-credentials-handoff.md` [S10904]

### M18 What does `c2pa-sniff.mjs` prove?
Only that container marks are present or not. It does not validate a
signature, hash or trust list.
`film-editor/library/m10/content-credentials-handoff.md`

### M19 (selection) A Ramadan version of a finished film with burned-in
  captions: re-cut from slots, or something else?
Rebuild the caption layer first; a burned-in master has no slots. A
new generated beat only if one shot changes.
`film-editor/library/m10/seasonal-cutdowns.md`

### M20 Give the WCAG general flash definition numbers.
A pair of opposing luminance changes of 10 per cent or more where the
darker image is below 0.80; no more than three in any second.
`film-editor/library/m10/photosensitivity-check.md` [S10902]

### M21 (expert) A logo flashes four times a second over 5 per cent of the
  frame. Does a whole-frame measure catch it?
No: it dilutes the change across the frame. Test the area (0.006
steradians, about 25 per cent of a 10 degree field) by region.
`film-editor/library/m10/photosensitivity-check.md` [S10902]

### M22 What did `flash-measure.mjs` report for the 5 Hz and 3 Hz tests?
5 flashes and `fail`; 3 flashes and `pass`.
`film-editor/library/m10/photosensitivity-check.md`

### M23 (selection) A hero film for a broadcaster asks for a certificate
  of flash safety. Script, `flash-window`, or a dedicated analyser?
A dedicated analyser (needs the owner). The scripts are first passes: give
measured results and no certificate.
`film-editor/library/m10/photosensitivity-check.md`

### M24 (expert) Why is a red flash tested separately?
Saturated red transitions are a stronger trigger: R/(R+G+B) of at least
0.8 and a chromaticity change over 0.2.
`film-editor/library/m10/photosensitivity-check.md` [S10902]

### M25 What belongs in an "alternatives rejected" entry?
The option, why not (with the brief's reason or a number), and the
trigger to revisit.
`film-editor/library/m10/alternatives-rejected.md`

### M26 (selection) A cut for a client whose own editor will take over:
  flat file, OTIO or XML, or FFmpeg script?
OTIO or XML plus a cut note; a flat file removes the cut.
`film-editor/library/m10/tool-route-choice.md`

### M27 Why list every food and drink shot in a Ramadan cut?
Daytime eating and drinking scenes are avoided as the agency's rule;
each shot gets a replacement or a trim.
`film-editor/library/m10/seasonal-cutdowns.md`

### M28 (expert) Why hold a spare in a seasonal job?
The dates follow moon sighting and may be announced late; a spare and a
trigger date avoid a wrong export.
`film-editor/library/m10/seasonal-cutdowns.md`

### M29 (selection) A voice with strong room reverb: denoise or re-record?
Re-record. Denoise does not remove room.
`film-editor/library/m10/dialogue-premix.md`

### M30 What goes in the premix hand-over?
Unprocessed tracks, the premix, and a list of filters and settings.
`film-editor/library/m10/dialogue-premix.md`

### M31 (expert) Nearest neighbour scored the highest PSNR in the scaler
  run. Why do you still not use it for photographs?
The source was a flat hard-edged test pattern with no fine texture; PSNR
there is a regression check, not taste. Use lanczos and look.
`film-editor/library/m10/upscale-and-interpolate.md` [S10900]

### M32 (expert) A shot with lettering arrives at 25 fps for a 50 fps
  delivery. Do you interpolate?
No: interpolating frames on lettering, a logo or a fast whip smears the
letters. Motion compensation scoring higher on PSNR does not change it.
Frames are never repeated either: refuse the take.
`film-editor/library/m10/upscale-and-interpolate.md`

### M33 (expert) The flash script passes a cut with a large red strobe.
  Is the cut cleared?
No. The script measures luminance only; red flashes and the area test
are checked by eye and measured region by region if needed.
`film-editor/library/m10/photosensitivity-check.md`

### M34 (expert) Why resize once, at the end of the chain?
Two scalings blur twice; resize once from the best source.
`film-editor/library/m10/upscale-and-interpolate.md`
