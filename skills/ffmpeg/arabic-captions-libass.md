# Arabic captions with libass

Verified: 2026-12-13. Every `sh` block ran on the [test bench](test-bench.md).

Read for: any Arabic text on a film (captions, titles), Arabic with
English on one screen, the mixed-direction faults, fonts, and why
`drawtext` is not used for Arabic.

Arabic is written right to left, letters join and change shape by
position, and numbers and Latin words run left to right inside an
Arabic line. The renderer must shape the letters (HarfBuzz) and
reorder them (FriBidi); libass does both [S33]. Its API names two
shaping levels, simple and complex [S41]. The `subtitles` filter
accepts a `shaping` option and says the complex engine is required
for correct Arabic and needs libass built with HarfBuzz [S2]. This
build has libass, HarfBuzz and FriBidi (see the [test bench](test-bench.md)).
Rule: all Arabic on a film goes through `subtitles` or `ass`.

The agency's language rules (formal Modern Standard Arabic unless the
client asks for a dialect; diacritics, numerals) belong to the Arabic
editor; a caption reaches this file after that review and the Arabic
gate. Language is asked on every order; there is no default. See also
[Blender Arabic notes](../blender/arabic-and-uae.md) for the 3D-text
side of the same rules.

When you need X, read from the line of Y:
- Burning an Arabic caption: "A first caption".
- A mixed Arabic and English line reads backwards: "Direction".
- Boxes or missing letters: "Fonts".
- Arabic over English: "Bilingual stacking".
- Why not drawtext: "Why not drawtext".

## A first caption

```sh
cat > ar.srt <<'S'
1
00:00:00,500 --> 00:00:03,000
مرحباً بكم في مقهى النخلة

2
00:00:03,200 --> 00:00:06,000
قهوة طازجة كل صباح
S
ffmpeg -i in.mp4 -vf \
  "subtitles=ar.srt:fontsdir=/usr/share/fonts/truetype/dejavu:\
force_style='FontName=DejaVu Sans,FontSize=28,Outline=2,Alignment=2'" \
  -c:v libx264 -crf 20 -c:a copy ar-burned.mp4
ffmpeg -ss 1 -i ar-burned.mp4 -frames:v 1 ar-frame.png
```

(Al Nakhla Café is an invented UAE business, used for tests only.)
The frame grab shows the joined letters of the line at the bottom
centre. The agent checks that the grab exists and is not blank
(`signalstats` on the caption area); the Arabic gate confirms the
shaping and the reading order; no person is waited for
(judging-an-ffmpeg-output.md).

## Direction

An Arabic caption that contains Latin words or numbers can display
in the wrong order when the renderer takes the base direction as
left to right. Tested here: a line such as `قهوة Al Nakhla Café بسعر
25 درهم فقط!` rendered with the Arabic first word at the left edge
and the exclamation mark at the right edge, which is the wrong order
for an Arabic sentence; the same line wrapped in the Unicode
right-to-left embedding mark U+202B at the start and U+202C at the
end rendered with the first word at the right edge and the mark at
the left, the right order. Plain U+200F at the start did not change
the result.

Rule: wrap every Arabic caption line in U+202B ... U+202C when
writing the file, in SRT and in ASS text. Put numbers and brand names
inside the line as they are; the embedding keeps them in order.
Trap: a caption file that looks right in a text editor and wrong in
the render: the editor has its own bidi settings; trust the render.

```sh
printf '1\n00:00:00,000 --> 00:00:04,000\n\xe2\x80\xab%s\xe2\x80\xac\n' \
  'قهوة Al Nakhla Café بسعر 25 درهم فقط!' > mixed.srt
ffmpeg -i in.mp4 -vf \
  "subtitles=mixed.srt:fontsdir=/usr/share/fonts/truetype/dejavu:\
force_style='FontName=DejaVu Sans,FontSize=24,Alignment=2'" \
  -t 2 -c:v libx264 -crf 22 -an mixed.mp4
```

Check the bytes: `grep -c "$(printf '\xe2\x80\xab')" mixed.srt` prints 1
when the mark U+202B (bytes e2 80 ab) is in the file.

## Fonts

libass finds fonts through fontconfig and any folder given in
`fontsdir` [S2][S33]. A font without Arabic glyphs shows empty boxes or
falls back to another font with a different look.

Rule:
1. Name the font in the style and ship its folder with `fontsdir`;
   never rely on what the machine happens to have, because a rented
   render machine differs from the desk.
2. Use a font whose licence allows embedding in video and which has a
   full Arabic set with Latin and digits: the project's Arabic font
   choices are the Arabic editor's and the graphic designer's
   decision; the bench used DejaVu Sans because it is on the machine.
3. Probe the render: a caption whose frame grab differs little from the
   background (low `signalstats` YDIF) when a caption should be
   present means the font failed.

```sh
fc-list :lang=ar family | sort -u | sed -n 1,5p
```

Trap: a font that has Arabic letters but not the Arabic-Indic digits
or the presentation of tashkeel (the marks); the numbers then fall
back to another font mid-line. Test the exact text.

## Bilingual stacking

Arabic and English together: two styles in an ASS file, one above the
other, each with its own alignment and margin. Arabic first when
the film's primary language is Arabic [judgment].

```sh
cat > bi.ass <<'S'
[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,Outline,Alignment,MarginV
Style: AR,DejaVu Sans,64,&H00FFFFFF,3,2,150
Style: EN,DejaVu Sans,46,&H00D8F0FF,3,2,70

[Events]
Format: Start,End,Style,Text
Dialogue: 0:00:00.50,0:00:03.00,AR,‫مرحباً بكم في مقهى النخلة‬
Dialogue: 0:00:00.50,0:00:03.00,EN,Welcome to Al Nakhla Café
S
ffmpeg -i in.mp4 -vf \
  "ass=bi.ass:fontsdir=/usr/share/fonts/truetype/dejavu" \
  -c:v libx264 -crf 20 -c:a copy bilingual.mp4
ffmpeg -ss 1 -i bilingual.mp4 -frames:v 1 bilingual.png
```

`PlayResX` and `PlayResY` fix the script's coordinate space so the
sizes are the same at any video size; set them to the final size,
and pass `original_size` to `subtitles` when the video size differs
from the script's [S2]. One line per language per event, same times;
the two lines must not collide: the Arabic margin is larger so that it
sits above the English.
Trap: stacking by using one dialogue with a line break: the two
languages then share one direction and one wrap; use two events.

## Wrapping and length

libass wraps long lines to the video width and, with a Unicode
line-break option, at word boundaries [S2]. In the test, a 12-word
Arabic line wrapped to two lines, correctly ordered, in libass, while
`drawtext` ran off both sides of the frame. Rule: write captions to
two lines at most; keep Arabic lines at 24 to 28 characters on a
vertical film [judgment] (subtitles-soft-and-burned.md).

## Why not drawtext

`drawtext` is a single-line label filter with options for position and
font. It can shape Arabic when the build has the libraries: the
filter itself needs libfreetype and libharfbuzz, the font-name option
and default font fallback need libfontconfig, and the `text_shaping`
option (default 1, on "if supported"; it joins Arabic letters and
reverses right-to-left runs) needs libfribidi [S30402]. This bench
build (FFmpeg 6.1.1) lists libfreetype, libharfbuzz, libfribidi and
libfontconfig in `ffmpeg -buildconf`; the Arabic test line
`مرحبا بكم` drew differently with `text_shaping=1` and `=0` (the
two PNG files differed). Without libfribidi the option is absent and
the text is drawn exactly as given: unjoined, left to right. Check
the build with `ffmpeg -hide_banner -buildconf` before any use. It is
still not used for Arabic captions because:
1. It has no automatic line wrapping: a long line runs off the frame
   (tested).
2. A mixed Arabic and English line had the same wrong base direction
   as libass; with no style or event system to repair it per line.
3. It needs one command or one filter per caption and per time
   range, where a caption file holds hundreds.
4. It does not fall back between fonts, and a missing font is an
   error at start; on a different machine the shaping depends on how
   FFmpeg was built, which a script cannot inspect before a paid
   render [judgment].
5. No style, outline, position or box by caption.

Depart when: one short label (a price tag of three words) in a
single known font and a known build, checked by a frame grab.
Rule: otherwise a caption file and libass, always. Never set
`text_shaping=0` for Arabic.

## Decision rules

- Rule: libass for every Arabic line; embed with U+202B and U+202C;
  ship the font folder; check the frame.
- Default: ASS with two styles for bilingual; SRT for exchange.
- Depart when: a platform takes an SRT upload for Arabic: send the
  SRT (with the embedding marks) and also keep a burned version.
- Trap: shaping verified only on the agent's machine; the render
  machine has a different libass or font set. Run the test frame on
  the render machine before the batch.

## Choosing

Deepened 2026-12-14 on `ffmpeg 6.1.1-3ubuntu5`: the size test in
subtitles-soft-and-burned.md (Fontsize relative to a 288-line
script) applies to Arabic lines too; this build's fonts for Arabic
were found with `fc-list :lang=ar`, which listed DejaVu and
FreeSerif only, so a job ships its own font folder [S13901].

- Arabic or bilingual captions burned into a social file: ASS
  through the `subtitles` filter with a shipped `fontsdir`; not
  `drawtext`, which shapes Arabic only on a build with HarfBuzz and
  FriBidi, cannot wrap lines and has no styles.
- Arabic only, simple lines, soft track for the web: SRT to
  `mov_text` in MP4 with `language=ara`; not ASS styling, which
  MP4 cannot carry.
- Bilingual stacked lines: two ASS styles at set margins; not one
  line with both languages mixed.
- A caption whose order looks wrong on screen: wrap the line in
  U+202B and U+202C (the section above); not a leading U+200F,
  which did not fix it.
- Near alternative: pre-render captions as a PNG or ProRes 4444
  overlay from a design tool when the style is beyond ASS; costs
  editing freedom, gains exact typography.
