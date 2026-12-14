# Framework: measuring frames with OpenImageIO (oiiotool)

Verified: 2026-12-14

## When to use

Use it to compare two frames, report statistics, convert colour spaces
and stamp a label, from the command line, on any image a film pipeline
produces (PNG, EXR, TIFF, JPEG). Run here (14 Dec 2026): `oiiotool` from
OpenImageIO 3.2.3.0 (PyPI wheel) with OpenColorIO 2.5.1 and its built-in
config `ocio://default`.

## Report and compare

`--info -v` prints size and channels; `--printstats` prints min, max,
average and standard deviation per channel [S7611]. Run here on a 640 x
360 frame: average 121.81, 128.94, 125.31 of 255, no NaN or Inf.

`--diff` compares two images and sets the exit status. Run here:
- same frame twice: `PASS`, exit 0;
- two different frames: RMS error 0.70, `FAILURE`, exit 1 (read with the
  shell's own `$?`; a pipe to `tail` hides it);
- a PNG against its own JPEG at quality 3: mean error 0.0019, PSNR 45.1,
  max error 0.125 at one pixel, and 7 pixels (0.003 per cent) over 0.1.
  With `--fail 0.1 --failpercent 1` it returned `WARNING`, exit 0.
Thresholds are `--fail` and `--warn` with `--failpercent` and
`--warnpercent` [S7611]; the default fail threshold is 0.000001, so a
lossy file fails a bare `--diff`.
`--pdiff` is the perceptual version: the two frames above had 5.19 per
cent of pixels fail it.
Rule: a regression test between two renders names the threshold and the
allowed percentage in the script, and keeps the difference image
(`--diff --absdiff -o diff.png`).
Starting point: lossless to lossless, `--fail 0.001`; lossy involved,
`--fail 0.1 --failpercent 1`.
When to depart: a render with noise or a different sampler; the pixels
differ by design, so compare statistics (`--printstats`) instead.
Trap: comparing 8-bit and float images; convert both first with `-d`.

## Colour and size

- `--resize 320x180 -o small.png` wrote a 320 x 180 file.
- `--colorconvert sRGB "ACEScg" -o x.exr` wrote a half-float EXR with the
  colour space tag `lin_ap1_scene`; `--colorconfiginfo` lists the spaces
  of the config in use. The built-in config names spaces such as ACES2065-1
  and ACEScc.
Rule: name the config. `ocio://default` is only a default; a production
uses the project's file (see colour-ocio-aces in the blender pack).
- `--text:x=20:y=40:size=24 "label"` stamps a label; run here it raised
  the red-channel average from 121.81 to 131.54 and left green and blue
  unchanged, so check the stamp colour before relying on it.

## Choosing

- oiiotool: fits frame regression, EXR work and batch colour conversion;
  does not fit video files (it reads images, not clips; extract frames
  with FFmpeg first, as in stills-and-contact-sheets of the ffmpeg pack).
- FFmpeg `ssim`, `psnr` or `libvmaf`: fits clip against clip with a
  number per frame (analysis-quality-metrics, ffmpeg pack);
  why not for one still: a single-frame video is clumsy.
- Python with Pillow and numpy: fits a custom check; why not for exit
  codes and colour spaces: `oiiotool` already does both.
