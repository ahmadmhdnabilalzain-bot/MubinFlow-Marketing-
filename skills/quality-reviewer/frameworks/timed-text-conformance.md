# Timed text conformance: subtitles and captions as a file

Read when a film ships with subtitles, captions or a text track, and the
file must pass a platform's or client's rules. The reading speed and the
end-card hold of burnt-in words are in
[words on screen and captions](words-on-screen-and-captions.md) and
[caption-timing.mjs](../scripts/caption-timing.mjs); this file is about
the text file itself. Verified: 2026-12-13. Tags: [S#] source;
[judgment] pack rule; [run here] executed on this host.

## 1. Which file, and why

- SRT: plain cues; no styling, no position, no language tag. Fine for a
  social upload (Instagram, TikTok and YouTube take it) [judgment].
- WebVTT: cues plus position, a language header and basic styling; the
  web's own format [judgment].
- TTML and IMSC1 (W3C) and EBU-TT-D (EBU): XML timed text for broadcast
  and streaming; positions, regions, fonts, and a language attribute.
  Streaming platforms ask for these [S6804]. The IMSC and EBU-TT pages
  did not render for this reader; their conformance rules are not
  restated here [unverified]. Read the platform's current delivery
  spec on the day.
- Burnt-in (open) captions: pixels, not a file; judged as picture
  ([words on screen](words-on-screen-and-captions.md)).

Choosing: a client's own Instagram or TikTok film: burnt-in for the
first line of defence (sound off), plus SRT where the platform takes it.
A YouTube film: SRT or VTT in each language so the viewer can switch. A
streaming or broadcast delivery: the platform's XML, never converted by a
reviewer. A cinema film: subtitles are a DCP matter, outside this file.

## 2. The Netflix limits, as one example set

Netflix's Timed Text Style Guide is published and is the most complete
open rule set; use it as a conformance model even for a non-Netflix
delivery, and say so in the record [S6804] [S6805].

- Duration per event: minimum 5/6 s (20 frames at 24 fps), maximum 7 s
  [S6804].
- Lines: at most 2 [S6804]. Break after punctuation and before
  conjunctions and prepositions; do not split an article from its noun, a
  first name from a last name, a verb from its subject pronoun [S6804].
- Characters per line: 42 in English [S6805].
- Reading speed: adult programmes up to 20 characters a second;
  children's up to 17 [S6805]. Some other-language guides set lower
  limits (17 and 13 in one read for this unit [unverified]); read the
  language's own guide.
- Position: centred, top or bottom, moved away from on-screen text
  [S6804].
- Two speakers in one event: a hyphen with no space, one speaker per
  line [S6805].
- Ellipsis: the single character, not three dots [one language's guide;
  check the one in force].
- Currency: not converted [S6804].

BBC's guide has another model: 37 characters a line for broadcast where
the medium is Teletext (reduced if coloured text is used), and the region
width sets the limit for online players; if both apply, use the smaller
[S6806].

Choosing: Netflix numbers for any streaming-style film; 37 for a
broadcast-style or television deliverable; for a phone social film the
platform's own safe zones decide the position
([platform specs](../../platform-specs/SKILL.md)) and 42 characters is
a ceiling, not a
target, because a vertical frame holds fewer [judgment].

## 3. A check you can run: the ten-line reader

Run [run here] on a three-cue SRT with deliberate faults (a 0.5 s cue,
a cue that overlaps the next, an over-long English line, and a 53
character-a-second Arabic cue). The checker, as run:

    python3 srtcheck.py t.srt
    1 short 0.5
    1 cps 48.0
    1 overlap next
    2 line over 42
    3 line over 42
    3 cps 53.0

The reader, in full (it is a short check, kept here, not a script of
the pack):

```python
import re, sys
T = r"(\d+):(\d+):(\d+)[,.](\d+)"
def sec(m): h, mi, s, ms = map(int, m); return h*3600 + mi*60 + s + ms/1000
cues = []
for blk in open(sys.argv[1], encoding="utf-8").read().strip().split("\n\n"):
    ln = blk.split("\n")
    m = re.match(T + r" --> " + T, ln[1])
    cues.append((sec(m.groups()[:4]), sec(m.groups()[4:]), ln[2:]))
for i, (a, b, tx) in enumerate(cues, 1):
    n = sum(len(x) for x in tx)
    if b - a < 5/6: print(i, "short", round(b - a, 3))
    if b - a > 7: print(i, "long", round(b - a, 3))
    if len(tx) > 2: print(i, "lines", len(tx))
    if any(len(x) > 42 for x in tx): print(i, "line over 42")
    if n / (b - a) > 20: print(i, "cps", round(n / (b - a), 1))
    if i < len(cues) and cues[i][0] < b: print(i, "overlap next")
```

Rows it tests: minimum and maximum duration, lines per event, characters
per line, characters per second, overlap with the next cue. Write the
limits as constants at the top and print the cue number and the value,
so the fix list can quote them. It is a reader of rules, not a judge of
translation: it cannot see that a line is wrong in meaning.

Counting Arabic [judgment]: count every letter, space and digit as one,
the combining marks (fatha, shadda and the rest, category Mn) in a second
figure, and apply the stricter. The repository's
[caption-timing.mjs](../scripts/caption-timing.mjs) does this count and
gives the seconds a text needs at 17 and at 20.

## 4. Conversion and the empty language

FFmpeg converts SRT to WebVTT and to TTML [run here]:

    ffmpeg -i t.srt t.vtt
    ffmpeg -i t.srt -f ttml t.ttml

Trap [run here]: the TTML written has `xml:lang=""`, an empty language,
and a fixed default region (bottom, 16c Arial). A platform or a screen
reader reads the empty language as a fault. After any conversion, set the
language by hand (`ar`, `en`), check the region, and read the file again.
A converted file is a new file: run section 3 on it, not on the source.

Trap: a right-to-left cue in a left-to-right file. Arabic with a number
or a Latin brand name needs the base direction marked (a Unicode right-
to-left mark, or the format's own direction attribute). Without it, the
full stop lands at the wrong end or the brand reverses [judgment]. The
reader panel decides; the machine check lists the cues that mix scripts
([Arabic edition rows](arabic-edition-rows.md)).

## 5. Sync of the text to the picture

Rule: a cue starts at the first sound of the line, not before, and ends
no later than about half a second after it. A cue that starts 200 ms early
reads as a spoiler; late by more than 200 ms reads as lag [judgment].
Method: list speech onsets with `silencedetect` and compare with cue
starts ([measured QC](measured-qc.md) section 5 has the command). A cue
that moves a shot change should not straddle the cut when it can be
helped: split at the cut [judgment].

## 6. The record

Each timed-text line in a film verdict states: the file format; the rule
set used (Netflix, BBC or the client's); the language attribute; the
count of cues failing each row; and the run command. A pass is "0 of 214
cues fail", never "looks fine". A held line says what is needed: the
platform's current spec.
