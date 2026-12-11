# Questions (continued)

More questions on the `video-editing` pack.

### Q31
Why can a -23 LUFS master not become a -14 LUFS file by gain alone?

Expected answer: +9 LU of gain pushes peaks that were at -1 dBTP near
+8 dBTP; a limiter pass or a separate mix is needed; a quieter
derivative is made by gain only. [judgment]
File: `loudness-standards.md`

### Q32
What is the one sync tolerance, and who judges lip sync?

Expected answer: Within 1 frame of the project frame rate (40 ms at 25
fps); over that fails; lip sync by eye is `viewer-or-check`.
[judgment]
File: `sync-and-multicam.md`

### Q33
In 8-bit BT.709, what are the limited-range levels?

Expected answer: Luma 16 to 235 (219 levels from 16), chroma 16 to 240.
[S12]
File: `colour-scopes-and-transforms.md`

### Q34
When does flashing become a risk under the ITU guidance, and why is the
check partial for an agent?

Expected answer: More than three flashes in any second with flashing
areas together over 25 per cent of the screen [S17]; it needs input 13
(per-frame luminance, flash counts, share of frame); sampled frames
cannot count flashes, so without it the item is `not checked`, and a
the viewer's report or an automated check confirms the finished file.
File: `final-check.md`

### Q35
A vertical 1080 x 1920 file is wanted from a 1920 x 1080 master. What is
the crop and what is wrong?

Expected answer: A crop of 608 x 1080, enlarged about 1.78 times: an
upscale; the master must be large enough (3840 x 2160) or the vertical
shot as such. [judgment]
File: `export-and-delivery.md`

### Q36
What order are checksum and rename done at ingest, and what is logged?

Expected answer: Checksum compare first, then rename; the original name
is logged beside the new one. [S29][judgment]
File: `conform-and-interchange.md`

### Q37
How is a proxy relink verified without comparing pixels?

Expected answer: Frame count, duration, frame rate, start timecode and
resolution equal the original's. [judgment]
File: `media-management.md`

### Q38
How long does a name card stay on screen and when does it start?

Expected answer: 3 to 4 seconds (4 to 5 for a long or bilingual
name), starting about 3 frames before the speaker's first word; it
leaves before the next cut. [judgment]
File: `motion-and-titles.md`

### Q39
What is the ease-out curve as numbers, and how does a renderer use it?

Expected answer: cubic-bezier(0, 0, 0.2, 1); progress p = frame over
length; find the curve output at x = p; value = from + (to - from) x
output. [judgment]
File: `motion-numbers.md`

### Q40
How many shots and what average shot length for a 15 second advert?

Expected answer: 5 to 8 shots, average shot length 2 to 3 s. [judgment]
File: `rhythm-by-format.md`

### Q41
What tolerances define a matched pair of shots?

Expected answer: Luma within 3 per cent, white balance within 150 K,
saturation within 5 per cent. [judgment]
File: `colour-correction.md`

### Q42
What gap between voice and ducked music, and what duck settings?

Expected answer: 12 to 18 dB below the voice while speech is present,
measured from stem levels; duck 6 to 10 dB deep, attack 50 to 100 ms,
release 300 to 600 ms. [judgment]
File: `mixing-and-loudness.md`
