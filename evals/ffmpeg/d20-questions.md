# Questions: depth wave D20, part one

Expert and selection questions on the measured additions to the
FFmpeg pack (run on `ffmpeg 6.1.1-3ubuntu5`, 2026-12-14). Types:
expert (E), selection (S), factual (F).

### D1
(E) A WebM VP9 file made with `yuva420p` was probed and its alpha
extracted, but the extract printed nothing. What was the cause and the fix?

Expected answer: The native `vp9` decoder drops the alpha plane; the
probe shows `yuv420p` with an `alpha_mode=1` tag. Put `-c:v libvpx-vp9`
before `-i`; the test then returned the alpha value that was set.
File: `alpha-and-sequences.md`

### D2
(S) An overlay is needed for an editor and another for a web page. Which
carries alpha for each and why not the other way round?

Expected answer: ProRes 4444 MOV for the editor, since editors read WebM
badly; WebM VP9 `yuva420p` plus an MP4 fallback for the web page; GIF
has a one-bit edge. Social files take no alpha: bake the background in.
File: `alpha-and-sequences.md`

### D3
(E) After a transparent WebM is trimmed in one command with a native
decoder, the file looks right on black. What happened and how to avoid it?

Expected answer: The alpha was lost in the decode step; black behind it
hid the fault. Decode with `libvpx-vp9`, or trim the PNG sequence and
encode once.
File: `alpha-and-sequences.md`

### D4
(E) `ffprobe` and `ffmpeg` are given a missing file. What are the exit
codes and why should a script test them?

Expected answer: ffprobe returns 1; ffmpeg returned 183 on the same input
(a bad `-map` returned 234 and an unknown filter 8). The printed text
changes between builds, the code does not.
File: `analysis-ffprobe.md`

### D5
(S) Is a clip truly constant rate? Which check and which not?

Expected answer: Count frames with `-count_frames` and compare with
duration times rate; `nb_frames` is header data and can be wrong. A
difference between `r_frame_rate` and `avg_frame_rate` also shows VFR.
File: `analysis-ffprobe.md`

### D6
(E) What does `-read_intervals "3%+#1"` print on a file with keyframes at
0, 2 and 4 s, and what does that teach?

Expected answer: `2.000000,I`: reading starts at the keyframe before 3 s,
so a read or a copy cut cannot start between keyframes.
File: `analysis-ffprobe.md`

### D7
(E) The `scdet` and `select` filters both find scene changes. Why can a
threshold not be copied between them?

Expected answer: `scdet` scores 0 to 100 (a join printed 29.251 with `t=10`);
`select='gt(scene,..)'` uses 0 to 1.
File: `analysis-filters-detectors.md`

### D8
(S) A machine-made clip may have stalled; which detector and which not?

Expected answer: `freezedetect d=1`; `scdet` sees no change and
`blackdetect` only black. Treat the log line as a candidate time and open
the frame.
File: `analysis-filters-detectors.md`

### D9
(E) Why run a detector on a known-bad clip first?

Expected answer: A detector that finds nothing in a file built to contain
the fault has the wrong settings, not a clean file.
File: `analysis-filters-detectors.md`

### D10
(E) On a 6 s 720p `mandelbrot` source, which preset was smaller and worse
than `medium` at CRF 23, and what does that teach?

Expected answer: `veryfast` gave 2.71 MB against 3.17 MB but PSNR 39.3 dB
against 41.0 dB. Judge presets by size and quality together.
File: `encoding-h264.md`

### D11
(S) A social cut for phones and a film with kept grain: which tune each?

Expected answer: Social and flat motion graphics: `-tune animation` or
none. Grain the client wants kept: `-tune grain`, which cost 60% more
bytes (5.13 MB against 3.17 MB). Not `grain` for clean footage.
File: `encoding-h264.md`

### D12
(E) What did `aq-mode=0` do on the test source and how should it be read?

Expected answer: It raised size (4.60 MB) and SSIM (0.9926): a trade of
bytes for similarity, not a fix; keep the default unless banding shows.
File: `encoding-h264.md`

### D13
(E) HEVC at CRF 24 against H.264 at CRF 23 on one source: what was
the saving and why is it not the reason to choose HEVC for social?

Expected answer: 7% smaller with lower SSIM (2.96 MB, 0.9891 against 3.17 MB,
0.9906). The platforms re-encode uploads, so the saving never reaches the
viewer; only the risk remains.
File: `encoding-h265.md`

### D14
(S) A 1080p HDR delivery to a TV and a social upload: which codec each?

Expected answer: HEVC 10-bit with `hvc1` for the TV (H.264 8-bit cannot
carry HDR10); H.264 for social.
File: `encoding-h265.md`

### D15
(E) Why keep `-tag:v hvc1` on every HEVC MP4?

Expected answer: Without it Apple players reject the file.
File: `encoding-h265.md`

### D16
(E) How did SVT-AV1 presets 4, 6, 8 and 10 compare in time and quality?

Expected answer: 34, 15, 6 and 3 s; SSIM 0.9928, 0.9924, 0.9919, 0.9914;
size 2.79 to 3.04 MB. Preset 6 matched preset 4 within 0.0004 in 44% of
the time.
File: `encoding-vp9-av1.md`

### D17
(S) A website background video: which codecs and in which order?

Expected answer: AV1, VP9, then H.264 as `<source>` lines so every browser
finds a file it plays; not a single AV1 file.
File: `encoding-vp9-av1.md`

### D18
(E) SVT-AV1 prints its banner whatever `-loglevel` says. What should a
job script do?

Expected answer: Redirect stderr and keep the exit code.
File: `encoding-vp9-av1.md`

### D19
(E) What did a cap of 1,500 kbit/s do to the `mandelbrot` encode?

Expected answer: Size fell from 3.17 MB to 1.26 MB and SSIM from 0.9906 to
0.9796: it acts on the busiest scenes only; visible on busy footage.
File: `rate-control-and-gop.md`

### D20
(S) A platform states a maximum bit rate; which mode and which not?

Expected answer: CRF with `-maxrate` and `-bufsize` (twice maxrate as a
start); not a bare `-b:v`, which starves busy scenes. Exact size target:
two-pass.
File: `rate-control-and-gop.md`

### D21
(E) What is the FFmpeg wiki's pairing for `-maxrate` and `-bufsize`?

Expected answer: `-maxrate 1M -bufsize 2M`: the buffer is what the
player is assumed to hold.
File: `rate-control-and-gop.md`
