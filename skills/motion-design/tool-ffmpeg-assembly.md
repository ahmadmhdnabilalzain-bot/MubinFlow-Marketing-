# FFmpeg and editly: cutting, assembly, sound and export

Read when footage or photographs are cut, graded, joined, mixed and
encoded; when graphics rendered elsewhere are composited; or when a
whole simple piece is to be drawn with filters or with editly.

FFmpeg itself (commands, cutting, joining, encoding, colour, loudness,
captions, analysis) is in the [ffmpeg](../ffmpeg/SKILL.md) pack, run on
the same build. This file keeps the editly route and the pieces drawn
with filters; where the two overlap, the ffmpeg pack governs.

Verified: 2026-12-06: FFmpeg 6.1.1 (system build) and editly 0.14.2,
rendered here [S54][S57][S65]

## Licence rule, one line

FFmpeg is LGPL 2.1 or later, and GPL for all of it if its GPL parts are
used; the build here has `--enable-gpl` and x264, so check the build's
licence before it ships inside a product or is handed to a client
[S54] (see [licence](../ffmpeg/hardware-encoders-and-licence.md)). Which build a
service must use, and the reading that a service
only running it is a different case from shipping it, is in
[toolbox.md](toolbox.md). editly is MIT [S57]. No legal advice.

## What this build supports

`ffmpeg -buildconf` showed **libass**, fontconfig, freetype, fribidi,
harfbuzz, libx264, libvpx, zimg. Arabic goes through libass: it joined
and ordered a line correctly here and in the survey. `drawtext` also
shaped my test line (Noto Sans Arabic) but the survey saw one letter as
an empty box with another font and string, so do not use `drawtext` for
Arabic [S65][S66]. Check libass on any other machine: `ffmpeg -hide_banner
-filters | grep ' ass '`.

## The working skeleton: a whole piece in one command

`build.sh` (rendered in 14 s, 15 MB; identical across runs). English,
counter and picture are FFmpeg filters; **Arabic goes through libass**
(the `ass` filter), with `fonts/NotoSansArabic-Bold.ttf` and
`fonts/Inter-Bold.ttf` beside it, not through `drawtext`:

```
#!/bin/sh
# usage: ./build.sh out.mp4      (1080x1920, 30 fps, 6 s)
OUT=${1:-out.mp4}
E='min(1,max(0,(t-1.5)/2))'              # counter progress 0..1
V="1250*(1-pow(1-$E,2))"                 # eased counter value
# ar.ass: one Arabic line (libass shapes and orders Arabic correctly)
{ printf '[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\n'
  printf 'PlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\n'
  printf 'Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour,'
  printf ' BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY,'
  printf ' Spacing, Angle, BorderStyle, Outline, Shadow, Alignment,'
  printf ' MarginL, MarginR, MarginV, Encoding\n'
  printf 'Style: Ar,Noto Sans Arabic,160,&H00FFFFFF,&H00000000,&H00000000,'
  printf -- '-1,0,0,0,100,100,0,0,1,0,0,8,120,192,0,1\n\n[Events]\n'
  printf 'Format: Layer, Start, End, Style, Name, MarginL, MarginR,'
  printf ' MarginV, Effect, Text\n'
  printf 'Dialogue: 0,0:00:00.60,0:00:06.00,Ar,,0,0,0,,'
  printf '{\\move(504,640,504,600,0,500)\\fad(500,0)}مصمم لأجل دبي\n'
} > ar.ass
FADE() { echo "min(1,max(0,(t-$1)/0.5))"; }
ffmpeg -y -loglevel error -loop 1 -framerate 30 -t 6 -i photo.jpg \
 -i bed.wav -filter_complex "
[0]scale=-2:4608:flags=lanczos:in_range=full:out_range=tv,format=yuv420p,
 zoompan=z='1+0.12*on/180':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*0.45'
  :d=1:s=1080x1920:fps=30,format=rgb24,
 colorchannelmixer=rr=0.8:gg=0.8:bb=0.8,format=yuv420p[bg];
[bg]drawtext=fontfile=Lat.woff:text='Built for Dubai':fontsize=96
  :fontcolor=white:x=504-text_w/2:y='420+40*(1-$(FADE 0.3))'
  :alpha='$(FADE 0.3)'[a];
[a]ass=ar.ass:fontsdir=fonts[b];
[b]drawtext=fontfile=Lat.woff:fontsize=150:fontcolor=white
  :text='%{eif\:trunc(round($V)/1000)\:d},%{eif\:mod(round($V),1000)\:d\:3}'
  :x=504-text_w/2:y=1000:enable='gte(t,1.5)*gte($V,999.5)'[c];
[c]drawtext=fontfile=Lat.woff:fontsize=150:fontcolor=white
  :text='%{eif\:trunc($V)\:d}'
  :x=504-text_w/2:y=1000:enable='between(t,1.5,9)*lt($V,999.5)',
 format=yuv420p[v]" \
 -map '[v]' -map 1:a -c:v libx264 -crf 16 -c:a aac -t 6 "$OUT"
```

Why each part is there:

- The photograph is scaled to twice the frame **before** `zoompan`;
  `zoompan` rounds its offsets to whole pixels, and on a small source a
  slow push-in steps. Smoothness is not asserted from stills
  (measuring-a-render.md); check the frame-to-frame shift on a render.
- `colorchannelmixer` in RGB darkens the picture by a fifth for
  legibility without shifting its colour (see failures).
- Fonts: `.woff` files worked in `drawtext` for the Latin lines. For the
  `ass` filter the family name in the style (`Noto Sans Arabic`) must be
  the name inside a `.ttf` in `fontsdir` (`fc-scan` shows it).
- ASS font size is the line height, not the em: `Noto Sans Arabic` at 160
  matched the 104 px used in the other tools; 104 drew about half size
  and 200 wrapped to two lines in the 768 px box.
- `\move(x1,y1,x2,y2,t1,t2)` and `\fad(in,out)` in the event give the
  rise and fade; times are milliseconds from the event's start.
- The counter has two `drawtext` lines because `eif` has no thousands
  separator: one below 1,000, one from 1,000 with a comma and a
  zero-padded remainder.
- Alpha of a `drawtext` is an expression of time; `enable` windows it.

## Cutting, grading, mixing: what was rendered

- Grade: `eq=contrast=1.06:saturation=1.1`, `colorbalance`,
  run on a footage clip (rendered in the combined test below).
- Loudness: `loudnorm=I=-16:TP=-1.5:LRA=11` in one pass gave -16.1 LUFS
  measured with `ebur128` on the output [S65]. One pass is an
  estimate; use two passes (measure, then apply) for delivery
  (video-editing; [loudnorm two-pass](../ffmpeg/audio-loudness.md)).
- `concat`, `xfade`, subtitles through libass and ProRes or WebM export
  from FFmpeg were not rendered for this file; they are run and
  checked in the [ffmpeg](../ffmpeg/SKILL.md) pack
  ([joining](../ffmpeg/joining-concat.md),
  [transitions](../ffmpeg/transitions-xfade-acrossfade.md),
  [captions](../ffmpeg/arabic-captions-libass.md),
  [masters](../ffmpeg/encoding-prores-and-masters.md)).

## Compositing graphics rendered elsewhere

```
ffmpeg -i footage.mp4 -c:v libvpx-vp9 -i graphics.webm -i bed.wav \
 -filter_complex "[0]eq=contrast=1.06:saturation=1.1,format=yuva420p[g];
  [g][1:v]overlay=format=auto,format=yuv420p[v];
  [2]loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=48000[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -t 6 out.mp4
```

11 s; frame looked at: the Arabic headline, counter and shape sat over
the graded footage with no halo. `-c:v libvpx-vp9` before the alpha
input is required. A ProRes alpha `.mov` is read without it
[S65]. The graphics tools' alpha renders are in their own files.

## editly: a JSON or JavaScript spec on top of FFmpeg

editly composes clips, layers, transitions and an audio file, using
WebGL for transitions, so it needs a display and native modules.

Install, as it worked here (about 40 s of installs):

```
apt-get install -y libxi-dev libxext-dev libx11-dev libgl1-mesa-dev \
  libglu1-mesa-dev libcairo2-dev libpango1.0-dev libjpeg-dev \
  libgif-dev librsvg2-dev xvfb pkg-config build-essential
```

`package.json`: `"dependencies": {"editly": "0.14.2"}` and
`"overrides": {"gl": "^8.1.6"}`. Without the override, `npm i` fails
compiling `gl@5` (`'uintptr_t' does not name a type`) on this compiler;
`gl@8.1.6` installed [S65]. Run under a virtual display:
`xvfb-run -a node run.mjs out.mp4`.

`run.mjs`:

```
import editly from 'editly';
import layer from './layer.mjs';

await editly({
  outPath: process.argv[2] ?? 'out.mp4',
  width: 1080, height: 1920, fps: 30,
  audioFilePath: './bed.wav', keepSourceAudio: false,
  clips: [{duration: 6, layers: [
    {type: 'image', path: './photo.jpg', resizeMode: 'cover',
      zoomDirection: 'in', zoomAmount: 0.12},
    {type: 'canvas', func: layer},
  ]}],
});
```

`layer.mjs` draws text, counter and shapes with node-canvas from the
layer's progress (0 to 1), which is the way to get Arabic right:

```
import {registerFont} from 'canvas';
registerFont('./Lat.ttf', {family: 'Lat'});
registerFont('./Ar.ttf', {family: 'Ar'});
const clamp = (v) => Math.min(1, Math.max(0, v));
const DUR = 6;   // seconds this layer lives; editly gives progress 0..1

export default ({width, height, canvas}) => ({
  onRender(progress) {
    const t = progress * DUR;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = clamp((t - 0.3) / 0.5);
    ctx.font = '96px Lat';
    ctx.fillText('Built for Dubai', 504, 516);
    ctx.globalAlpha = clamp((t - 0.6) / 0.5);
    ctx.direction = 'rtl';                       // base direction
    ctx.font = '104px Ar';
    ctx.fillText('مصمم لأجل دبي', 504, 710);
    ctx.direction = 'ltr';
    ctx.globalAlpha = clamp((t - 1.5) / 0.3);
    const e = clamp((t - 1.5) / 2);
    ctx.font = '150px Lat';
    ctx.fillText(Math.round(1250 * (1 - (1 - e) ** 2))
      .toLocaleString('en-US'), 504, 1150);
  },
  onClose() {},
});
```

Fonts must be `.ttf` or `.otf` for node-canvas (convert a `.woff2` with
`pip install fonttools brotli` and `TTFont(...).flavor = None`).
Rendered in 15 to 19 s, 11 to 12 MB, identical across two runs. A
second clip with a `fade` transition (0.4 s) worked; the transition
overlaps the clips, so the total is the sum of durations minus the
overlap [S65].

## Failure modes met

- **Desaturated, grey picture** from `drawbox=...:color=black@0.25:
  t=fill` on a photograph: the average of a water patch went from a
  true (45, 111, 142) to (53, 78, 84). The box blends the colour
  planes toward zero. A luma-only `lutyuv=y='val*0.8'` fixed blue and
  green but pulled red to 21 where about 36 was due (a hue shift);
  darkening in RGB with `colorchannelmixer` gave (34, 86, 112) against
  an expected 36, 89, 114. Always compare a patch of the output with
  the source when a filter touches the whole frame [S65].
- Two-line Arabic in `drawtext` spaced the lines about 255 px apart at
  120 px (the font's own line height); the second line overlapped the
  counter. With libass, size the line to fit; ASS font size is not the em.
- editly `title` layer (fabric): Arabic shaped and in order, but the
  bottom was cut, the last letter's dots lost. Use the canvas layer.
- editly audio ran 5.66 s for a 6 s piece (a source of 6 s): pad or
  re-mux with FFmpeg (`apad`, `-t 6`) and check the lengths.
- `gl` build failure (above); a render without `xvfb-run` has no
  display for WebGL.

## What makes the output look expensive or cheap in this tool

Measured with the rig of [tool-hyperframes.md](tool-hyperframes.md) as
source [S65].

- **Sub-frame motion blur (any tool).** Render the source at 4x or 8x
  the delivery rate, average, keep one frame in N:
  `-vf "tmix=frames=4,select='eq(mod(n\,8)\,3)',setpts=N/(30*TB)" -r 30`
  (8x source, 4 averaged: a 180 degree shutter). Fastest-frame edge
  width on a 200 px square moving 212 px a frame: 3 px with none; with 2
  samples (4x) two hard ghost edges, 116 px; with 4 samples (8x) 172 px
  and nearly smooth; HyperFrames' own blur gave 148 px, smooth. Cost: a
  render at 4x took 12.7 s, at 8x 15.2 s, against 7.0 s on the small rig.
  HyperFrames accepts up to 240 fps, so 8x is its limit at 30.
- **Supersampling.** `scale=1080:1920:flags=lanczos` from a 2x render
  (2160 x 3840); useful for WebGL and canvas, little for DOM text.
  The 2x file is a step;
  deliver 1080 x 1920 unless the client's brief asks for 4K in writing.
- **Colour management.** Convert and tag explicitly:
  `-vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
  -colorspace bt709 -color_primaries bt709 -color_trc bt709
  -color_range tv`. Without that, FFmpeg converts RGB with BT.601 and
  tags BT.470BG or nothing. Same photograph decoded as BT.709: default
  conversion gave (37.6, 105.0, 142.9) for a source patch of (44.8,
  111.1, 141.6) (red 7.2 low); explicit conversion and tags gave (41.9,
  107.7, 139.0), within 3 levels. Tags found in the other tools' files:
  HyperFrames BT.709 limited; Remotion default BT.470BG full range
  (JPEG frames) or none (PNG); Revideo, Motion Canvas, editly, FFmpeg
  defaults: none [S65]. The full tagging rule is in
  [colour tags and range](../ffmpeg/colour-tags-and-range.md).
- **Easing and overlap.** FFmpeg filters take expressions of `t`; write
  the curve once, `e = 1 - pow(1 - u, 3)` for an ease-out, and reuse it
  (the skeleton's counter and fades). Stagger by changing the offset in
  each expression.
- **Frame pacing.** `-r 30` with `-fps_mode cfr` (the older name is
  `-vsync`) gives a constant rate; see
  [frame rate](../ffmpeg/frame-rate-conversion.md). A
  24 fps source converted with `fps=30` repeated every fifth frame
  (45, 75, 75, 0, 75 px steps for a linear mover): render at 30. Check
  `nb_frames` against seconds times rate, and audio against video length.
- **Filters that look cheap.** A whole-frame black `drawbox` desaturates
  (above); heavy sharpening and `minterpolate` frame blending were not
  tried here.

## Checks on the output

`ffprobe` for frames, size, rate, pixel format and both stream lengths;
a patch of colour against the source; loudness with `ebur128`; frames
at each text entrance; Arabic joined, ordered and uncut; two renders
compared by checksum. The full hand-off check is in
[judging an FFmpeg output](../ffmpeg/judging-an-ffmpeg-output.md).

## Choosing

- FFmpeg filters or a code renderer: FFmpeg for cutting, joining,
  grading, mixing and encoding; HyperFrames or Remotion for designed
  type or layout. A filter-graph title card costs hours, and
  `drawtext` is unsafe for Arabic.
- editly for a quick JSON assembly of clips, titles and transitions; a
  raw command for every setting and a byte-for-byte reproducible build.
  Read 2026-12-14 [S17804][S17805]: latest is 0.14.2 (2022), MIT.
- Copy or re-encode: stream copy for a lossless cut at a keyframe;
  re-encode for a frame-exact cut or a format change.
- Graphics for an editor: render with alpha (ProRes 4444 or WebM);
  keep captions out of a master that will be re-versioned.
- The GPL reading above decides whether the build may ship.
Traps: mixed frame rates when joining; loudness left unnormalised.
