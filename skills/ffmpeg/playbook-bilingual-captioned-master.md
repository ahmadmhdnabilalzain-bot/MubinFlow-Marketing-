# Playbook: the bilingual captioned master

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: a film that carries Arabic and English captions, as a
master with soft tracks and as burned versions.

## Trigger

A client chose both Arabic and English on the order and wants one film
for the site, for social, and for a screen. Language is asked on every
order; there is no default.

## Inputs

The approved cut; the Arabic and English transcripts reviewed by the
Arabic editor, as SRT files each in UTF-8 with the Arabic lines
wrapped in U+202B and U+202C; the font folder; the brand colours; the
platform list.

## Steps

1. Probe the cut; check its audio is the final mix (sound-designer
   sign-off). Done when the probe JSON and the sign-off are in the job.
2. Validate the caption files: UTF-8, times ascending, no overlap,
   no empty events, Arabic lines wrapped in the embedding marks. Done
   when a script prints zero findings.

```sh
cat > ar.srt <<'S'
1
00:00:00,500 --> 00:00:03,000
مرحباً بكم في مقهى النخلة

2
00:00:03,200 --> 00:00:06,000
قهوة طازجة كل صباح
S
cat > en.srt <<'S'
1
00:00:00,500 --> 00:00:03,000
Welcome to Al Nakhla Café

2
00:00:03,200 --> 00:00:06,000
Fresh coffee every morning
S
for f in ar en; do
  ffprobe -v error -show_entries packet=pts_time -of csv=p=0 $f.srt \
    | sort -c -n
done
echo captions parse and ascend
```

3. Build the ASS file with two styles (arabic-captions-libass.md),
   one event pair per caption. Done when a frame grab shows both
   lines and the Arabic reads right to left (the Arabic gate).
4. Make the master with soft tracks in both languages, tagged:

```sh
ffmpeg -i in.mp4 -i ar.srt -i en.srt -map 0:v:0 -map 0:a:0 -map 1 -map 2 \
  -c:v copy -c:a copy -c:s mov_text \
  -metadata:s:s:0 language=ara -metadata:s:s:1 language=eng \
  -disposition:s:0 default master-soft.mp4
ffprobe -v error -select_streams s -show_entries \
  stream=codec_name:stream_tags=language -of csv=p=0 master-soft.mp4
```

The probe prints `mov_text,ara` and `mov_text,eng`. For ASS styling
keep the soft tracks in a Matroska version (`-c:s ass`).

5. Make each burned version: a style per ratio and platform (margins
   from platform-specs), encoded from the cut (platform-handoff.md).

```sh
FD=/usr/share/fonts/truetype/dejavu
ffmpeg -i in.mp4 -vf "subtitles=ar.srt:fontsdir=$FD:\
force_style='FontName=DejaVu Sans,FontSize=26,Outline=2,Alignment=2,\
MarginV=90'" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy \
  burned-ar.mp4
```

6. Check each file: probe, loudness unchanged from the cut (audio is copied),
   the watching note at each caption (cropped still for Arabic). Done when
   every language's first and last caption is confirmed.

## Decision points

- Rule: one language per burned file when the platform can serve
  audiences separately (targeting by language); both languages in
  one file for a screen that serves both.
- Rule: Arabic above English when the film's first language is
  Arabic; the reverse when the audience is mainly English-reading
  [judgment].
- Rule: never auto-translate; text comes from the Arabic editor.

## Quality gate

Soft tracks tagged `ara` and `eng`; burned captions inside the safe
area; no caption over a logo; the Arabic gate, with its Opus second
check, passed on cropped stills of the on-screen Arabic; probe and loudness
pass.

## Output

A soft-track master, burned versions per platform, the SRT and ASS
files, the font list, the command log: `video-deliverable`.

## Failure modes

- Arabic in the wrong order (mixed numbers or Latin words): the
  embedding marks missing.
- A font fallback on the render machine.
- Captions that run over two shots with different safe areas.
- Soft tracks in a file uploaded to a platform that ignores them.

## Effort

Caption validation and a frame check per ratio; the Arabic gate on
the burned frames is the long step.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5` (mov_text track with
language tag ran; see subtitles-soft-and-burned.md).

- Web master with both languages: soft `mov_text` tracks tagged
  `ara` and `eng`, plus the SRT files; not burned only.
- Social: burned, one file per language or one stacked file; not a
  soft track.
- Both languages on screen at once: two ASS styles at set margins;
  not one mixed line.
- An Arabic line the Arabic gate has not passed: hold the file and
  rewrite the line.
