# Questions: depth wave D20, part four

Measured additions to the FFmpeg pack, 2026-12-14 (continues part three).
Types: expert (E), selection (S), factual (F).

### D76
(E) Which options read a graph from a file in 6.1, and which newer
option was rejected?

Expected answer: `-filter_script:v` and `-filter_complex_script` ran;
`-/filter:v` (named in newer manuals) gave `Unrecognized option`.
File: `filtergraphs.md`

### D77
(S) A one-stream tweak, a two-input effect and a batch graph?

Expected answer: `-vf`; `-filter_complex` with labels; a graph file with
parameters filled by a script; not a long shell string.
File: `filtergraphs.md`

### D78
(E) Why does moving a graph into a file remove a class of failures?

Expected answer: Commas and quotes need escaping inline and not in a file.
File: `filtergraphs.md`

### D79
(E) What share of a 16:9 frame survives a 9:16 cover crop?

Expected answer: A 608x1080 strip: 32%; blurred fit keeps all at 56% of the
height.
File: `reframing-social-ratios.md`

### D80
(S) A centred talking head, a graphic and a moving subject?

Expected answer: Cover crop; blurred fit; a tracked crop box from the job
sheet; not one fixed crop.
File: `reframing-social-ratios.md`

### D81
(E) Why `setsar=1` after a crop and scale?

Expected answer: It avoids a stray sample aspect ratio tag.
File: `reframing-social-ratios.md`

### D82
(E) An SRT copied into MP4 with `-c:s srt` failed. What works?

Expected answer: `mov_text` with `language=eng` and a default disposition
(MKV can take `srt` or `ass`).
File: `subtitles-soft-and-burned.md`

### D83
(E) `Fontsize=24` on a 1920x1080 frame: how big is the text?

Expected answer: The word `HIGH` was 188 px wide and 57 px high; 48 and 96
scale it linearly (libass assumes a 288-line script).
File: `subtitles-soft-and-burned.md`

### D84
(S) Social ads and a web master: burned or soft?

Expected answer: Burned on social (platforms ignore soft tracks); soft
`mov_text` tracks plus the SRT for the web master.
File: `subtitles-soft-and-burned.md`

### D85
(S) Arabic-only simple captions as a soft track, and Arabic burned in?

Expected answer: SRT to `mov_text` with `language=ara`; ASS through the
`subtitles` filter with a shipped font folder; not `drawtext`.
File: `arabic-captions-libass.md`

### D86
(E) Why ship the font folder with an Arabic caption job?

Expected answer: The rented machine's fonts differ (here only DejaVu and
FreeSerif for Arabic); a font without glyphs shows boxes.
File: `arabic-captions-libass.md`

### D87
(E) Which fix worked for mixed-order Arabic lines?

Expected answer: Wrapping in U+202B and U+202C; a leading U+200F did not.
File: `arabic-captions-libass.md`

### D88
(E) `h264_nvenc` is listed by `-encoders` but fails here. Why?

Expected answer: The name only shows the code is compiled in; no GPU or
`/dev/dri` exists, so it failed with `Operation not permitted`.
File: `hardware-encoders-and-licence.md`

### D89
(S) Proofs on a GPU box and the delivery master?

Expected answer: NVENC or VAAPI for proofs; `libx264` or `libx265` for the
master until measured; `libx264` on a machine with no GPU.
File: `hardware-encoders-and-licence.md`

### D90
(E) How do you adopt a hardware encoder safely?

Expected answer: Run the x264 `slow` against it at equal file size on the
rented GPU, with SSIM; and test the device before the job.
File: `hardware-encoders-and-licence.md`

### D91
(E) Four 6 s encodes: sequential at 4 threads against parallel?

Expected answer: 9.8 s against 7.4 s parallel (about 24% sooner); default
threads and `-threads 1` tied.
File: `headless-at-scale.md`

### D92
(E) Why do two parallel outputs of the same size differ in bytes?

Expected answer: x264 writes its settings, including threads, into the
stream: compare with `framemd5`, not `cmp`.
File: `headless-at-scale.md`

### D93
(S) Many short files, one long file and a long file on several machines?

Expected answer: Parallel jobs one per core with `-threads 1`; default
threads; split at keyframes and join with the concat demuxer.
File: `headless-at-scale.md`

### D94
(E) What do the social cut-down's keyframes and tags look like?

Expected answer: Keyframes at 0, 2 and 4 s from `-g 50` with
`-sc_threshold 0`; tags `tv` and `bt709`; profile High; `moov` second.
File: `playbook-social-cutdown.md`

### D95
(E) The audio stream of a 6 s cut measured 6.016 s. A fault?

Expected answer: No: 16 ms of AAC priming.
File: `playbook-social-cutdown.md`

### D96
(S) Many lengths of one film and a dozen files?

Expected answer: Cut each length from the master; parallel jobs one per core
for a dozen; not a delivery file as the source.
File: `playbook-social-cutdown.md`

### D97
(E) A quiet voice and the audiogram waveform?

Expected answer: A -30 dB sine drew 6 px in a 100 px box: add gain to the
waveform branch only.
File: `playbook-podcast-audiogram.md`

### D98
(S) A social clip from a podcast and the full episode for a host?

Expected answer: A captioned audiogram; the audio file with metadata and
chapters; not a video render.
File: `playbook-podcast-audiogram.md`

### D99
(E) How do you find a place to cut a clip?

Expected answer: `silencedetect=n=-40dB:d=0.3`, cutting inside a pause.
File: `playbook-podcast-audiogram.md`
