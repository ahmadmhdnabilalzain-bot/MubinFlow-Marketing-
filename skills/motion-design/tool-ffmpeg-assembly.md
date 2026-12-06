# FFmpeg and editly: cutting, assembly, sound and export

Read when footage or photographs are cut, graded, joined, mixed and
encoded; when graphics rendered elsewhere are composited; or when a
whole simple piece is to be drawn with filters or with editly.

Verified: 2026-12-06: FFmpeg 6.1.1 (system build) and editly 0.14.2,
rendered here [S54][S57][S65]

## Licence rule, one line

FFmpeg is LGPL 2.1 or later, and GPL for all of it if its GPL parts are
used; the build here has `--enable-gpl` and x264, so check the build's
licence before it ships inside a product or is handed to a client
[S54]. editly is MIT [S57]. No legal advice.

## What this build supports

`ffmpeg -buildconf` showed libass, fontconfig, freetype, **fribidi and
harfbuzz** (what lets `drawtext` shape Arabic), libx264, libvpx, zimg.
Check these on any other machine before relying on Arabic lettering in
`drawtext`: `ffmpeg -hide_banner -buildconf | tr ' ' '\n' | grep -E
'fribidi|harfbuzz'` [S65].

## The working skeleton: a whole piece in one command

`build.sh` (rendered in 15 s, 15 MB; identical across runs):

```
#!/bin/sh
OUT=${1:-out.mp4}
E='min(1,max(0,(t-1.5)/2))'              # counter progress 0..1
V="1250*(1-pow(1-$E,2))"                 # eased counter value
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
[a]drawtext=fontfile=Ar.woff:text='مصمم لأجل دبي':fontsize=104
  :fontcolor=white:x=504-text_w/2:y='600+40*(1-$(FADE 0.6))'
  :alpha='$(FADE 0.6)'[b];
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
- Fonts: `.woff` files worked in `drawtext`; the Arabic line needs no
  option, shaping and direction are automatic with fribidi.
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
  (video-editing).
- Not rendered here: `concat`, `xfade`, subtitles through libass,
  ProRes or WebM export from FFmpeg itself. Test a frame before use.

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
  counter. Use one line sized to fit, or position two `drawtext` calls.
- editly `title` layer (fabric): Arabic shaped and in order, but the
  bottom was cut, the last letter's dots lost. Use the canvas layer.
- editly audio ran 5.66 s for a 6 s piece (a source of 6 s): pad or
  re-mux with FFmpeg (`apad`, `-t 6`) and check the lengths.
- `gl` build failure (above); a render without `xvfb-run` has no
  display for WebGL.

## Checks on the output

`ffprobe` for frames, size, rate, pixel format and both stream lengths;
a patch of colour against the source; loudness with `ebur128`; frames
at each text entrance; Arabic joined, ordered and uncut; two renders
compared by checksum.
