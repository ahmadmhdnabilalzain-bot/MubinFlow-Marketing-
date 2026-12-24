# Reframing for 9:16, 1:1, 4:5 and 16:9

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read for: turning one 16:9 film into vertical, square and portrait
versions, with the subject kept in frame and the text inside the safe
areas.

## The rule

One piece for every platform (`LEDGER.md` 4df): the film is made once
and other ratios are reframed from it, not rebuilt. A reframe is a
crop of the master, a blurred-fill, or a fit; never a stretch.

Rule by shot, in this order:
1. Subject centred or movable: crop (cover).
2. Subject wide, text across the frame, or a product shot that must
   not lose edges: fit inside the new frame with a blurred copy
   filling the rest (the social look) or a brand-colour bar.
3. A shot whose subject moves: crop with a tracked or keyframed
   `x` position.

Default: cover crop centred for people and landscapes; blurred fit
for graphics and products.
Depart when: the client's own live footage is larger than 1080p with
the safe centre framed: crop from it, then export at 1080p or 720p
[judgment].

## Sizes

From the platform-specs quick reference: 9:16 is 1080x1920, 1:1 is
1080x1080, 4:5 is 1080x1350, 16:9 is 1920x1080 ([quick
reference](../platform-specs/quick-reference.md)). Compute the crop
box from the source: for a 1920x1080 source, a 9:16 centre crop is
608x1080 (1080 x 9/16 = 607.5, take an even 608) then scale to
1080x1920.

```sh
ffmpeg -i in.mp4 -vf "crop=608:1080,scale=1080:1920:flags=lanczos,\
setsar=1" -c:v libx264 -crf 20 -an v-crop.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 v-crop.mp4
```

The probe prints `1080,1920`. Trap: a 608-wide strip upscaled to
1080 is a 1.78x enlargement; the result is soft. Cropping from a 1080p
source gives a vertical file that is effectively 608x1080; say so, make
the vertical natively at 1080x1920, or crop the client's larger footage.
No generation upscaler is used [judgment].

## Blurred fit (the social look)

The same picture fills the frame blurred and scaled up; the sharp
one sits on top:

```sh
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]split=2[bg][fg];\
[bg]scale=1080:1920:force_original_aspect_ratio=increase,\
crop=1080:1920,boxblur=30:5[bgb];\
[fg]scale=1080:-2[fgs];\
[bgb][fgs]overlay=(W-w)/2:(H-h)/2,setsar=1,format=yuv420p[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -c:a aac v-blur.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 v-blur.mp4
```

The probe prints `1080,1920`. Blur radius 20 to 40; `boxblur` is fast
and `gblur=sigma=40` is smoother [judgment]. Rule: use it when
nothing may be cropped; never when the sharp part is 1080 wide and
the bars would be only a few pixels (then pad plainly).

## Moving crops

A crop x position that changes with time follows a subject. Keyframe
by expression:

```sh
ffmpeg -i in.mp4 -vf \
  "crop=608:1080:x='(iw-608)*t/10':y=0,scale=1080:1920,setsar=1" \
  -c:v libx264 -crf 20 -an pan.mp4
```

This pans left to right over the 10 s. Real tracking needs
coordinates from the job sheet or a detector; the agent does not guess a
subject position, it asks the creative director for the box or uses
the face or product box the job sheet supplies. Trap: a crop box
that is not an even number; and one that moves by a fraction of a
pixel per frame, which shimmers (use whole-pixel steps or smooth
the path).

## Safe areas

Platform overlays cover parts of a vertical frame. Platform-specs
holds the figures per platform (for Meta Reels ads: top 14%, bottom
35%, sides 6%; confirm in its quick reference). Rule: keep all text
and the logo inside the most restrictive set for the destinations,
and check with a guide overlay on a frame grab before encoding
(overlays-and-logos.md).

```sh
ffmpeg -i v-crop.mp4 -vf "drawbox=x=65:y=270:w=820:h=860:\
color=red@0.6:t=4" -frames:v 1 safe-check.png
```

## Square and 4:5

```sh
ffmpeg -i in.mp4 -vf "crop=1080:1080,setsar=1" -c:v libx264 -crf 20 \
  -an sq-crop.mp4
ffmpeg -i in.mp4 -vf "scale=-2:1350,crop=1080:1350,setsar=1" \
  -c:v libx264 -crf 20 -an p45.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height \
  -of csv=p=0 p45.mp4
```

The probe prints `1080,1350`. A 4:5 crop from 16:9 takes the centre
864x1080; the scale step makes the height 1350 first, then crops the
width.

## Decision rules

- Rule: crop for people, fit for graphics, track for movement.
- Default: centred cover crop, blurred fit for graphics.
- Depart when: text or logo reaches the edge of the 16:9 frame: the
  crop will cut it; redo the layout in each ratio, do not crop.
- Trap: one crop box reused for every shot of a film; the subject
  leaves frame on the second shot.

## Advanced: both reframes proven (2026-12-14)

Deepened on `ffmpeg 6.1.1-3ubuntu5`; both commands ran on `in.mp4`
and the probe printed `1080,1920` for each [S13901]:

- Cover crop: `crop=ih*9/16:ih,scale=1080:1920:flags=lanczos,
  setsar=1`. It takes a 608x1080 strip of the 16:9 frame: 32% of
  the picture survives. Whatever sat outside it is gone.
- Blurred fit: `split`, a scaled-up and `boxblur=40:5` copy as the
  background and the original scaled to 1080 wide in the middle:
  the whole picture survives at 56% of the height.
- `setsar=1` after a crop and scale avoids a stray aspect ratio tag.

Decision rule on what survives: if the key content is wider than
608 px of the 1080-high frame (two people side by side, a wide
product, a headline), crop loses it; fit or regenerate. Plan the
vertical version in the shot plan.

Trap: auto-reframe by centre crop on a film whose subject sits on a
third. Check the first, middle and last frame of each shot.

## Choosing

- A talking head centred in frame: centred crop; not blurred fit,
  which makes the face small.
- A graphic or a wide product shot: blurred fit; not a crop that
  cuts the product.
- A subject that moves across the frame: a tracked crop box from
  the job sheet; not one fixed crop for the whole film.
- A clip not yet made: generate 9:16 natively; not a reframe
  afterwards (shoots are not a service we sell).
