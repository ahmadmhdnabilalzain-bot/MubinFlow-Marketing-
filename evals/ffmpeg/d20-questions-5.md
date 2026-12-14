# Questions: depth wave D20, part five

Measured additions to the FFmpeg pack, 2026-12-14 (continues part four).
Types: expert (E), selection (S), factual (F).

### D100
(S) Many placements from one ad?

Expected answer: One master and one encode per row; not a chain of
conversions; capped CRF below a stated cap.
File: `playbook-ad-versions.md`

### D101
(E) Why check each platform's spec on the day?

Expected answer: A spec from memory fails the gate; a platform rule outranks
this file.
File: `playbook-ad-versions.md`

### D102
(S) TV spot and social ad loudness?

Expected answer: Separate targets as rows in the matrix.
File: `playbook-ad-versions.md`

### D103
(S) Clips from different generators: copy join or normalise?

Expected answer: Normalise each branch then the `concat` filter; a copy join
can mix sizes in one stream.
File: `playbook-generated-assembly.md`

### D104
(E) Flicker in a generated clip?

Expected answer: A shorter shot, a dissolve over the worst frames, or
regenerate; not blur.
File: `playbook-generated-assembly.md`

### D105
(S) The finished generated film for delivery?

Expected answer: ProRes 422 HQ master then the delivery encodes; not an
H.264 final used as the master.
File: `playbook-generated-assembly.md`

### D106
(S) Web master with two languages and a social version?

Expected answer: Soft `mov_text` tracks tagged `ara` and `eng` plus SRTs;
burned for social.
File: `playbook-bilingual-captioned-master.md`

### D107
(E) A line the Arabic editor has not cleared?

Expected answer: Hold the file; not shipped on a machine's reading.
File: `playbook-bilingual-captioned-master.md`

### D108
(E) Both languages on screen at once?

Expected answer: Two ASS styles at set margins; not one mixed line.
File: `playbook-bilingual-captioned-master.md`

### D109
(E) `-disposition:a:1 default` on a second audio stream: result?

Expected answer: Both streams read `default=1`; clear first with
`-disposition:a 0`, then set one.
File: `stream-selection-and-map.md`

### D110
(S) A normal film and replacing audio of a file?

Expected answer: `-map 0:v:0 -map 0:a:0?`; `-map 0:v -map 1:a -c
copy`; not `-map 0`.
File: `stream-selection-and-map.md`

### D111
(E) Order of `-map` and a track menu?

Expected answer: Output order follows `-map`; put the main language first.
File: `stream-selection-and-map.md`

### D112
(S) A static logo, an animated logo and a review watermark?

Expected answer: PNG overlay in the safe area; ProRes 4444 or WebM from a
design tool; a low-opacity centred burn, not a corner logo.
File: `overlays-and-logos.md`

### D113
(E) `enable='between(t,1,3)'`: unit?

Expected answer: Seconds of the input, not frames.
File: `overlays-and-logos.md`

### D114
(E) A vector logo and the encode?

Expected answer: Render the logo at final size; not scale a small PNG at
encode time.
File: `overlays-and-logos.md`

### D115
(S) Social upload, client download and changing specs?

Expected answer: H.264 with faststart and a 2 s GOP; the same plus a ProRes
master on request; read the platform's page on the day.
File: `platform-handoff.md`

### D116
(E) A wrong-looking output with no error?

Expected answer: Probe both files and compare the four colour tags, rate and
size; not a re-encode with other settings.
File: `troubleshooting.md`

### D117
(S) A hang in a script?

Expected answer: Add `-nostdin`; not a longer timeout.
File: `troubleshooting.md`

### D118
(E) What three checks found things headline numbers hid?

Expected answer: Worst-frame SSIM, per-frame size after a join, loudness
after the AAC encode.
File: `judging-an-ffmpeg-output.md`

### D119
(S) A creative grade and a rendering regression?

Expected answer: A person judges the grade; a metric pass for the regression.
File: `judging-an-ffmpeg-output.md`

### D120
(S) A delivery on a deadline?

Expected answer: The full hand-off check; not skipped because the encode
looked fine.
File: `judging-an-ffmpeg-output.md`
