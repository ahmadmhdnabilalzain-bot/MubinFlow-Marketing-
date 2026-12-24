# ProRes data rates and storage budgets

Verified: 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5` (`prores_ks`). Every

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

`sh` block ran on the [test bench](test-bench.md).

Read for: how big a ProRes master will be, how much disk a job needs,
and whether a file's reported bitrate fits the flavour it claims.

## Flavours and tags

| `-profile:v` | Flavour | ffprobe `profile`, `codec_tag_string` |
|---|---|---|
| 0 | 422 Proxy | `Proxy`, `apco` |
| 1 | 422 LT | `LT`, `apcs` |
| 2 | 422 | `Standard`, `apcn` |
| 3 | 422 HQ | `HQ`, `apch` |
| 4 | 4444 | `4444`, `ap4h` |
| 5 | 4444 XQ | `XQ`, `ap4x` |

The bench printed every pair above. Rule: identify a flavour by the
`profile` field, never by its bitrate; neighbouring flavours differ by
only 1.2 to 1.5 times and content moves a bitrate more than that.

## Apple's target data rates, Mb/s (no alpha)

Targets for Apple's own encoder, April 2022 white paper [S30403].
Size = frame size, rate = frame rate. One flavour per column.

| Size and rate | Proxy | LT | 422 | HQ | 4444 | 4444 XQ |
|---|---|---|---|---|---|---|
| 1280x720 25p | 19 | 42 | 61 | 92 | 138 | 206 |
| 1920x1080 24p | 36 | 82 | 117 | 176 | 264 | 396 |
| **1920x1080 25p** | 38 | 85 | 122 | 184 | 275 | 413 |
| 1920x1080 30p (29.97) | 45 | 102 | 147 | 220 | 330 | 495 |
| 1920x1080 50p | 76 | 170 | 245 | 367 | 551 | 826 |
| 1920x1080 60p | 91 | 204 | 293 | 440 | 660 | 990 |
| 3840x2160 24p | 145 | 328 | 471 | 707 | 1061 | 1591 |
| **3840x2160 25p** | 151 | 342 | 492 | 737 | 1106 | 1659 |
| 3840x2160 30p | 182 | 410 | 589 | 884 | 1326 | 1989 |
| 3840x2160 50p | 303 | 684 | 983 | 1475 | 2212 | 3318 |

The paper lists 1080 at 25p as "50i, 25p"; the rate is per frame, so
25p and 50i cost the same. Scaling rule: the target is bits per frame
times frames per second, so rate = (25p value) x fps / 25, rounded;
use the table first, because Apple's figures are rounded by hand.
Maximum: no frame exceeds the target bits per frame by more than about
10 per cent [S30403]. Alpha in a 4444 file adds data; the table is for
sources without alpha.

## FFmpeg is not Apple's encoder

`prores_ks` has no target rate. It quantises to a fixed matrix and
only caps each macroblock (`bits_per_mb`: profiles use 200 to 2400
bits, the maximum is 8000) [S30400].
Result: a flat or clean picture lands well under the table, a noisy
one near it. Bench, 1920x1080 at 25p, 2 s, format bitrate (Mb/s):

| Source | Proxy | LT | 422 | HQ | 4444 |
|---|---|---|---|---|---|
| clean test pattern | 17.4 | 35.3 | 46.1 | 62.4 | 96.4 |
| same plus heavy noise | 40.2 | 89.1 | 128.3 | 193.2 | 287.7 |
| Apple target, 25p | 38 | 85 | 122 | 184 | 275 |

Noisy footage came out 5 per cent over every target; clean material
came out at 34 to 47 per cent of it. Rule: budget disk from the
table (the safe upper bound) and from a 10 s sample of the real film
for the expected figure; take the larger of the two for a batch.

## Check a file's bitrate against its flavour

```sh
ffprobe -v error -show_entries stream=profile,width,height,r_frame_rate \
  -of csv=p=0 master.mov
ffprobe -v error -select_streams v:0 -show_entries stream=bit_rate \
  -of csv=p=0 master.mov
```

Use the stream `bit_rate` for the picture alone, or the format
`bit_rate`, which adds the audio (2.3 Mb/s for 24-bit stereo PCM at
48 kHz). Steps:

1. Read the flavour from `profile`, and size and rate from the probe.
2. Find the table row. Convert: Mb/s = bit_rate / 1 000 000.
3. Accept from 0.3 to 1.10 times the table value. Above 1.10 times
   means the wrong row (a 50p file read as 25p), a different flavour,
   or a file that is not ProRes from this encoder. Below 0.3 times
   means a near-black or still picture, or a flavour lower than the
   tag says; open a frame to decide.
4. Never accept or reject a flavour on this ratio alone; step 1 wins.

Example: a 1080p25 file tagged `HQ` reads 62 Mb/s. Table 184; ratio
0.34: plausible for clean graphics, so accept and look at a frame.
The same file reading 230 Mb/s is 1.25 times the table: wrong row,
check the frame rate with `r_frame_rate`.

## Worked storage budget

The 3840x2160 rows are for sizing a client's own camera files; what we
make and deliver is 1080p or 720p [judgment].

Job: 12 films of 60 s, 1920x1080 at 30p, ProRes 422 HQ master each,
plus a 1920x1080 30p Proxy offline copy of each.

1. HQ master: 220 Mb/s x 60 s / 8 = 1 650 MB, about 1.65 GB.
2. Audio: 2.3 Mb/s x 60 s / 8 = 17 MB; round up with the headroom.
3. Headroom for the 10 per cent frame cap: 1.65 x 1.10 = 1.8 GB.
4. Proxy copy: 45 Mb/s x 60 s / 8 = 338 MB, about 0.3 GB.
5. Per film: 1.8 + 0.3 = 2.1 GB. Twelve films: 25 GB.
6. Working copies and one regrade pass double it: allow 51 GB, and
   keep 20 per cent of the disk free for the render scratch space.

Per hour at 1080p25: HQ 184 Mb/s is 83 GB; LT 85 Mb/s is 38 GB;
Proxy 38 Mb/s is 17 GB (the white paper prints the same figures).
Decimal units: 1 GB = 1000 MB. Rule: write the budget in the job
file with the table row used, so a re-quote can redo it.

Trap: sizing from a clean test clip. The easy source in the bench gave
a third of the real figure; a 10 s sample of real footage is the
minimum evidence.

## Done when

The flavour read from `profile` equals the plan; the bitrate sits in
the 0.3 to 1.10 band of its table row; the disk budget names the row,
the length and the headroom.
