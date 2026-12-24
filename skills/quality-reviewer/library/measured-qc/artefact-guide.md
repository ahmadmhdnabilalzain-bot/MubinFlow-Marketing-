# Artefact guide: name the fault, make the test pattern, measure it

Read when a frame looks wrong and the word for the fault decides the
refusal and the fix. The names matter: "blocking" goes back to the
encoder, "banding" to the grade or the bit depth, "moire" to the scaler or
the subject, and a refusal that names the wrong one wastes a round
([write a refusal](../../playbooks/write-a-refusal.md)). Verified:
2026-12-14. Tags: [S#] source; [judgment] pack rule; [run here] executed
on this host (FFmpeg 6.1.1, Python 3 with numpy).

Faults of generated pictures (morph, hands, drift) are in the
[fault catalogue](../../frameworks/fault-catalogue.md); this file is about the
file.

## How to look

Rule: no frame cut from a video goes to a Claude call (4ox); name the
artefact from the detectors and the Gemini note. A tool that measures
pixels reads a frame at 100 and 200 per cent [judgment]:

    ffmpeg -ss 12.4 -i f.mp4 -frames:v 1 -vf \
      "crop=640:360:600:300,scale=iw*2:ih*2:flags=neighbor" g.png

Look at the dark areas first (banding and blocking hide in shadows), then
flat skies and walls, then fine repeating texture (cloth, mesh, a
building's windows), then red and blue edges. Always the frame after a
cut: an encoder spends bits badly right after a cut.

## The catalogue

For each: what it looks like, cause, how to test, how to measure, who
fixes. A measure supports the eye; it does not replace it.

### Blocking (macroblocking)

Looks like: a grid of squares, most visible in smooth dark areas and in
fast motion. Cause: bit rate too low for the content; or a heavy
re-encode of an already compressed file [judgment].

Test: encode the same clip at a very low rate and compare [run here]. A
10 s test clip at 150 kb/s, against the same clip at CRF 18, gave a
block-edge ratio of 3.15 against 2.49. The ratio is the mean absolute
difference across every eighth pixel boundary over the mean at other
columns, on a grey frame. Read it against the source, never alone: a
test card full of edges starts at 2.5 [run here]. A rise of 20 per cent
or more over the reference says blocking [judgment].

Fixes: raise the rate, use a two-pass or CRF encode, upload a higher
quality file to a platform that will re-encode. Owner: the editor at
export ([export](../../../video-editing/export-and-delivery.md)).

### Banding (contouring)

Looks like: stepped bands in a sky, a wall or a vignette. Cause: 8-bit
quantisation of a smooth ramp, made worse by compression that flattens
tiny steps, and by a grade that stretches the dark end [judgment].

Test [run here]: a dark horizontal ramp (`gradients` source, 0x101010 to
0x303030, 1280 px wide) is 28 distinct luma levels in the source, the
longest flat step 338 px. Encoded at CRF 30 the longest flat run was
1007 px: the encoder merged neighbouring steps into one wide band. Count
the longest flat run along one row of a grey frame, before and after.
A run more than double the source's says the encode made banding
[judgment]. The pattern is a free and exact test source:

    ffmpeg -f lavfi -i "gradients=s=1280x720:c0=0x101010:c1=0x303030:\
    x0=0:y0=0:x1=1280:y1=0:d=1:r=25,format=yuv420p" -frames:v 25 t.mp4

Fixes: a 10-bit encode, light noise or grain added before the encode
(dither), or a gentler grade. Owner: colourist, then editor.

### Ringing and halos

Looks like: a bright or dark outline beside a hard edge, often around
text or a logo. Cause: over-sharpening, a lanczos scaler pushed hard, or a
low-pass filter in an encoder at a hard edge [judgment].

Test: scale a sharp-edged card up and down and zoom on the edge. Measure
the overshoot: a value above the white of the card, or below its black,
beside the edge is ringing. `signalstats` YMAX above the card's own white
on a limited-range clip proves it [S6800].

Fixes: a softer scaler (bicubic, not lanczos with a large window), less
sharpening. Owner: editor or compositor.

### Moire and aliasing

Looks like: shimmering coloured or banded patterns on fine repeats
(cloth, grilles, brick, a screen filmed by a camera) and crawling "jaggies"
on slow diagonals. Cause: the subject's detail is finer than the pixel
grid, or a scaler that skips samples (nearest, fast bilinear).

Test: a `zoneplate` source (rings of rising frequency) scaled with each
scaler shows which one aliases (pattern runs here; the scaler comparison
was not measured, [judgment]). Judge on the real frame at 200 per cent.

Fixes: scale with area or lanczos; shoot or generate with softer detail;
change the subject's cloth. Owner: the maker. Not fixable in QC.

### Chroma bleed and 4:2:0 edges

Looks like: a smeared red or blue fringe on a coloured edge, bad on pure
red text over black. Cause: 4:2:0 subsampling stores colour at half
resolution [judgment].

Test: a card with 1 px pure red text on black, encoded yuv420p. Fix: keep
reds off thin type, use a thicker weight, deliver 4:2:2 for a master.

### Combing and interlace artefacts

Looks like: comb teeth on moving edges. Cause: interlaced material shown
as progressive. Test: `field_order` and `idet`
([measured QC](measured-qc.md)); on real camera files the Multi frame
TFF or BFF count is large. On a synthetic clip `idet` misreports
[run here]; do not use it there.

### Flicker, judder and strobing

Looks like: brightness pulsing (a light with the wrong shutter against
the mains frequency: 50 Hz in the UAE, so a 1/50 s or 1/100 s shutter is
safe and a 1/60 s shutter pulses under LED or fluorescent light
[judgment]); uneven motion (24 fps content on a 60 Hz display without
pulldown). Test: plot YAVG per frame from `signalstats` and look for a
periodic wobble of more than 2 levels on a static shot [S6800]
[judgment, not run here]. Owner: the maker (re-shoot) or the editor
(deflicker).

### Mosquito noise and smearing in motion

Looks like: a buzzing halo around a moving object; or wiped detail in
fast pans. Cause: an encoder at a low rate. Same measure and fixes as
blocking.

### Colour and level faults

Crushed blacks, clipped whites, wrong matrix: measured in
[measured QC](measured-qc.md) section 4 with `signalstats` and the colour
tags; judged by the colourist.

## Test patterns that exist in FFmpeg [run here]

These sources ran on this host: `smptehdbars`, `smptebars`, `testsrc2`,
`gradients`, `zoneplate` [S6800]. Use them to prove an encoder setting
before it touches a client file, never as the file itself. Lines for the
record: the source, the setting, the number measured.

Not available here: a source called `colorbars` (use `smptebars`), and the
`zoneplate` option `kxx` does not exist in this build; read the build's
own `ffmpeg -h filter=zoneplate` before using an option from a page
[run here].

## Traps

- Testing with a pattern the build lacks: `colorbars` does not exist,
  `smptebars` does [S18614].
- Judging at 100 per cent on a high-density screen: zoom to the pixel.
- Naming the fault from a still: banding and blocking look alike in a
  small frame; take the frame at 200 per cent.
- A fix from the wrong owner: blocking goes to the encoder, banding to
  the grade.
- Reading the build's FFmpeg as current: 6.1.1 here, 9.1 latest
  [S18614].

## Choosing

- A social film seen on a phone: blocking in dark scenes and banding in a
  gradient background are the two that show; check those two on the
  platform's own re-encode, not on the master.
- A cinema or LED wall: banding and ringing show at size; judge frames at
  200 per cent ([cinema frames](../../playbooks/review-cinema-frames.md)).
- A brand film with cloth or architecture: moire first.
- A film made from generated clips: look for blocking only after the
  generation tool's own encode; the faults in the catalogue come first.
- A very short loop for a feed: skip the flicker test; the loop is too
  short to show it.

Trap: calling every soft frame "compression". Soft from a low rate shows
blocking and smearing together; soft from the lens or the model has clean
edges and no blocks. One look at 200 per cent decides.
