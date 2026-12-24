# Checklist: caption and title files, Arabic and English

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Use before a caption layer or a sidecar file is signed. Each item: pass,
fail or not checked, with its input. A caption you did not look at in a
render is `not checked`.

## Do these first (Arabic)

- Every Arabic line has passed the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`), and a Claude Opus
  read-back of the render matches it (item 22). Render, OCR round trip
  against the approved string, read-back: a mismatch fails; no person is
  asked.
- Muted, the captions carry the message (item 23, [sound
  off](../frameworks/sound-off.md)).
- The digit pass, before anything else is read: read the brand sheet's
  digit family for each language; apply by reading
  `scripts/caption-digits.mjs <file>` (it lists every digit, every
  separator and every cue, and exits non-zero on mixed digits or mixed
  Latin and Arabic signs); convert the file, not the note, and log it
  "form only"; take out any cue the approved copy and the claims log do
  not support and send the claim to `compliance`; re-run until it exits
  zero. Done when the output is clean and the removed cues are listed
  ([words and captions](../playbooks/words-and-captions.md), digit pass).
- One digit family per film; Arabic number runs isolated; no figure
  changed from the approved copy (item 7, 12).
- No added claim and no word of compliance, certification or approval.

## Timing

1. Each line's hold is at least the longest of the word hold, the
   character hold and the frame floor ([reading
   time](../frameworks/reading-time.md); the speed table is in
   `video-production` captions).
2. Each line starts 0 to 3 frames before its first word and ends 6 to 12
   frames after its last, or later for reading. For a streaming
   delivery use [subtitle timing](../frameworks/subtitle-timing.md):
   in-time within 1 to 2 frames of the audio, out-time half a second
   past it, gaps of 3 to 11 frames closed to 2, 2 frames before a cut.
3. No title crosses a cut mid-hold; a word appears on a cut where it can.
4. Every line is rebuilt from the locked cut: first and last caption
   frames match the lock list's version.
5. Two languages on screen at once: the longer reading time plus 0.5 s.

## Text

6. Strings equal the approved copy; claims, prices and calls to action are
   not reworded.
7. Names and numbers equal the brief and the brand sheet; digit style is
   one throughout.
8. Spoken code-switching is captioned as spoken; no cut inside it.
9. Line length within the limits in `video-production` captions, per
   language and per shape; two lines at most ([captions across
   shapes](../playbooks/captions-by-shape.md)).
10. Breaks at phrases; never between a word and its particle or a name
    and its title.

## Right to left and shaping

11. Each Arabic line is drawn in a render and looked at: letters joined,
    right to left, no spaced letters [S17].
12. A Latin word, a number or a percent sign inside an Arabic line keeps
    its direction; where it flips, the run is one isolate [S18].
13. Punctuation sits on the correct side: the Arabic comma and question
    mark at the line's left end as read; a full stop does not jump to the
    wrong edge [judgment]. Look at each in the render.
14. The font has every glyph used (shadda and other marks included) and
    is licensed for the use; no fallback font in the render.
15. No letter animated alone; a word or line moves as a unit.

## Sidecar files

16. One file per language; UTF-8; the file's lines equal the burned
    captions (compare the strings, not the look).
17. The format the platform takes (SRT or WebVTT are the common ones
    [judgment]); a platform with no sidecar gets burned captions only.
18. Names carry language and version: `rim_c0171_cap_ar_v2.srt` [judgment]
    from the pack's naming rule.
19. The sidecar opens in a plain viewer with the Arabic in order.

## Safety and sign-off

20. Inside the platform's safe zone, clear of interface buttons.
21. Contrast of text on picture is readable at phone size; checked on the
    brightest and darkest frame under the line.
22. Every Arabic line has passed attested-usage and the Claude Opus read-back
    (see "Do these first").
23. The audio-less test: muted, the captions carry the message
    ([sound off](../frameworks/sound-off.md)).
24. A caption adds no claim the claims log lacks, no word of compliance,
    certification or approval.

## Choosing

- **Run "Do these first (Arabic)" on every film with Arabic**; run the
  sidecar items only when a caption file is delivered.
- **A burned-in caption** passes the timing and shaping items; **a
  sidecar file** also passes the file items and the platform's own limits.
- **A fail on shaping** (broken joining, flipped digits) returns to the
  `arabic-editor`; the editor never decides Arabic correctness alone.
