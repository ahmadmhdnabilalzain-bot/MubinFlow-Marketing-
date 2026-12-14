# Alpha, sequences and transparent clips

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: making or using a clip with transparency (ProRes 4444,
WebM, PNG sequence), turning a render into a film, and checking that
alpha survived.

## Which carries alpha

| Container and codec | Alpha | Pixel format | Use |
|---|---|---|---|
| ProRes 4444 in MOV | yes | `yuva444p10le` | master for editors |
| VP9 in WebM | yes | `yuva420p` | web overlay |
| PNG sequence | yes | `rgba` | renders from 3D or motion tools |
| H.264, H.265, AV1 (MP4) | no | | never for transparency |
| GIF | 1 bit | | not for brand work |

The ProRes and VP9 rows were run in the bench [S21]. Rule: transparency in a
master is ProRes 4444 or a PNG
sequence; for the web, WebM VP9 alpha, with an H.264 fallback that
has the background baked in.

## Making alpha

A graphic with a translucent card, rendered with alpha. The `geq`
filter sets each pixel's colour and alpha (204 is 80%):

```sh
ffmpeg -f lavfi -i "color=c=black:s=1280x720:r=25:d=2,format=rgba" \
  -vf "geq=r=11:g=61:b=46:a='if(between(X,100,800)*between(Y,500,620),\
204,0)'" -c:v prores_ks -profile:v 4 -pix_fmt yuva444p10le \
  -vendor apl0 card.mov
ffprobe -v error -select_streams v:0 -show_entries \
  stream=codec_name,profile,pix_fmt -of csv=p=0 card.mov
```

The probe prints `prores,4444,yuva444p12le`: ProRes decodes 4444 as
12-bit, whatever 10-bit format was named on the way in. Name an alpha
format on purpose: with an RGBA source and no `-pix_fmt` FFmpeg chose
`yuva444p12le` here, and naming a non-alpha format such as
`yuv444p10le` dropped the alpha (both tested). A drawn box on a
transparent `color` source stays transparent in this build (a test
card made with `drawbox` had no alpha at all), so build test graphics
with `geq`. Check that alpha exists in data, not only in the tag:

```sh
ffmpeg -i card.mov -vf "alphaextract,format=gray,signalstats,\
metadata=print:key=lavfi.signalstats.YMAX:file=/dev/stdout" \
  -frames:v 1 -f null - | grep YMAX | sed -n 1p
```

It prints `lavfi.signalstats.YMAX=205`: the card is 80% opaque (about
204 of 255). A value of 255 everywhere means opaque; 0 means fully
transparent. Run this check first on any clip that should be
transparent.

## Overlaying a clip with alpha

```sh
ffmpeg -i in.mp4 -i card.mov -filter_complex \
  "[0:v][1:v]overlay=0:0:eof_action=pass,format=yuv420p[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 20 -c:a copy with-card.mp4
```

The overlay input is `yuva444p10le`; `overlay` handles the
conversion. Trap: `-pix_fmt yuv420p` on the overlay input drops the
alpha before the filter runs; put `format` after the overlay.

## PNG sequences

Renders from Blender and motion tools arrive as numbered PNGs. Rule:
set the frame rate on the input with `-framerate`, name by pattern,
and count frames against the render log [S37].

```sh
mkdir -p png
ffmpeg -f lavfi -i "color=c=black:s=640x360:r=25:d=2,format=rgba" \
  -vf "geq=r=200:g=30:b=30:a='if(between(X,40,240)*between(Y,40,140),\
180,0)'" png/f_%04d.png
ffmpeg -framerate 25 -i png/f_%04d.png -c:v libvpx-vp9 \
  -pix_fmt yuva420p -auto-alt-ref 0 -b:v 800k seq.webm
ffmpeg -framerate 25 -i png/f_%04d.png -c:v prores_ks -profile:v 4 \
  -pix_fmt yuva444p10le seq.mov
ls png | wc -l
```

The count is 50. Gaps in the numbering stop the sequence at the first
gap; use `-start_number n` when a sequence starts above 0, and a
glob (`-pattern_type glob -i 'png/*.png'`) only when names sort
correctly [S37]. Trap: a sequence at the wrong rate (a 30 fps render
read at 25) plays slow; the render log states the rate.

## Colour of semi-transparent edges

Straight alpha keeps colour separate from transparency; premultiplied
alpha has the colour already multiplied by alpha. Mixing the two
gives a dark or light fringe. FFmpeg offers `premultiply` and
`unpremultiply` filters [S2]. Rule: ask for straight alpha from the
tool; if a fringe shows on a dark frame, `unpremultiply` the overlay
before use [judgment].

## Flattening alpha onto a background

```sh
ffmpeg -f lavfi -i color=c=0x0b3d2e:s=1280x720:r=25:d=2 -i card.mov \
  -filter_complex "[0:v][1:v]overlay,format=yuv420p[v]" -map "[v]" \
  -c:v libx264 -crf 20 flat.mp4
```

For a H.264 fallback of a WebM overlay: composite on the page's
background colour as above. Rule: never ship a file with a black
background to a client who asked for transparency; say which format
carries it.

## Decision rules

- Rule: ProRes 4444 or PNG for masters; WebM VP9 for the web; verify
  alpha with `alphaextract`.
- Default: straight alpha, 10-bit 4444, final frame size.
- Depart when: no alpha is truly needed: bake onto the background.
- Trap: an alpha file that plays fine in a desktop player (which
  draws black behind) and is opaque; check the data.

## Advanced: where alpha is lost

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`; pixel formats
checked against the codecs manual [S13902].

- VP9 alpha: a WebM written with `yuva420p` reads back as
  `yuv420p` with the tag `alpha_mode=1`. The native `vp9` decoder
  returned no alpha (the extract printed nothing); `-c:v
  libvpx-vp9` before `-i` returned `YMAX=180` for a card made with
  `a=180`. Name the decoder whenever you test alpha.
- `premultiply=inplace=1,unpremultiply=inplace=1` round-trips a
  card without error (ran). Use the pair to fix a fringe, not as a
  default step.
- Test alpha against the value you set (180 here), not only
  against 255.
- Ship a baked H.264 fallback beside any WebM overlay; a player
  that ignores alpha shows black.

Trap: passing a transparent WebM through a native-decoder step (a
trim or a scale in one command) and shipping the result: alpha is
gone and the file looks right on black. Decode with `libvpx-vp9`,
or trim the PNG sequence and encode once.

## Choosing

- Overlay for an editor: ProRes 4444 in MOV; not WebM, which
  editors read poorly.
- Lower third for a web page: WebM VP9 `yuva420p` plus an MP4
  fallback; not GIF (1-bit edge, 256 colours).
- Many frames from Blender with alpha: PNG sequence, encode once;
  not clip-to-clip re-encoding, which loses alpha at each step.
- A social post: bake onto the brand colour in H.264; platforms
  take no alpha file.
- Near alternative: EXR sequences keep float colour and alpha for
  a compositor; too large to deliver, right for a hand-off.
