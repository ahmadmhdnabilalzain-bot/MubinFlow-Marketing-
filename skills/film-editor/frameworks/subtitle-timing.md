# Subtitle timing: out-times, chaining and shot changes

Verified: 2026-12-14

Read to time a caption or subtitle file against audio and picture:
where an in-time and an out-time sit, when to close a gap, and what a
shot change does. Reading speed, line length and the Arabic limits are
in [reading time](reading-time.md) and the [caption
check](../checklists/caption-check.md); this file is the placing.

When you need X, read from the line of Y:
- The numbers: "Numbers first".
- Out-time longer than the audio: "Out-time extension".
- Gaps between lines: "Chaining".
- A cut near a line: "Shot changes".
- A frame-by-frame case: "Worked example".

## Numbers first

Source: Netflix Timed Text Style Guide, subtitle timing page, last
change logged 2025-07-04 [S35460], and its general requirements
[S4]. Written for 24 fps; "half a second" is 12 frames at 24, 15 at
30, 30 at 60.

- In-time: on the first frame of audio, or within 1 to 2 frames of it,
  read from the waveform.
- Out-time with nothing after it: at least half a second past the end
  of the audio. Never set it to the last word.
- Minimum hold 20 frames at 24 fps (5/6 s [S4]); the timing page
  words it "20 frames (or 4/5 sec)": the two differ by under a frame;
  design to 20 frames and 5/6 s. At other rates take 5/6 s rounded up
  (25 fps: 21 frames; 30 fps: 25). [judgment]
- Maximum hold 7 seconds (5 on an upright film [judgment]), two lines at
  most [S4].
- Keep the 20-frame floor for one or two words; give longer lines
  more by extending the out-time.
- Gap between two lines: 2 frames at every frame rate. At 24 fps a gap
  of 3 to 11 frames is not allowed: close it to 2. A gap is 2 frames
  or half a second and more.

## Out-time extension

1. Take the end of the audio. Done when the frame is on the sheet.
2. Extend the out-time half a second past it (12 frames at 24).
   Done when the line has its reading margin.
3. If the next line starts inside that half second, extend only to 2
   frames before the next in-time ([Chaining](#chaining)).
4. If a shot change falls inside the extension, see "Shot changes".
5. Check the hold against reading speed: the extension is the first
   place to find time before cutting words.

A line already extended half a second past the audio is not stretched
again to close a gap: re-segment, merge, or leave a gap of half a
second or more. [S35460]

## Chaining

Chaining (also "closing gaps") joins a run of lines with even gaps.

- Where a gap of under half a second exists, raise the previous
  line's out-time to 2 frames before the next in-time.
- Chain by moving the previous out-time, never the next in-time: the
  in-time stays on the audio.
- Do not chain across a shot change or past a half-second extension.
- Uneven reading speed: merge with the line before or after to borrow
  time, keeping the single or dual speaker format. [S35460]

## Shot changes

Subtitles sit inside shots. All limits are half a second.
- Dialogue starts on a cut or up to half a second after it: set the
  in-time to the first frame of the new shot.
- An out-time within half a second of the frame before a cut: extend
  it to 2 frames before the cut.
- Audio ends before a cut and no line follows: still set the out-time
  2 frames before the cut, if the extension would cross it. Edit the
  text for reading speed if needed. Last resort: 12 frames after the
  cut, only when no lingering effect shows.
- Dialogue starts 9 to 11 frames before a cut (24 fps): bring the
  in-time to half a second before the cut, or move it to the first
  frame of the new shot.
- Dialogue that really crosses the cut may cross it: out-time 2
  frames before it, or at least half a second after it.
- A line may not cross a scene change unless the speaker starts
  before it. On-screen text translated as a forced narrative copies
  the text's timing; if the text holds the whole shot, out 2 frames
  before the cut. [S35460]

## Worked example (24 fps, frames shown as seconds:frames)

Line A, audio 5:00 to 6:06. Line B, audio starts 6:14.
- A in 5:00. Half a second past the audio would be 6:18, beyond B.
  Gap between audio is 8 frames (3 to 11): close it. A out = 6:12 (2
  frames before B). A holds 36 frames = 1.5 s; B in 6:14.
Line C, audio 9:00 to 10:06, nothing after; a cut at 10:16.
- Half a second past the audio is 10:18, past the cut. Out within half
  a second of the cut: out 10:14. C holds 38 frames, 1.58 s, above 20.
Line D, audio starts 12:15; cut at 13:00 (9 frames after).
- In 12:12 (half a second before the cut) or 13:00.
Check each case by timecode in the render, not the file.

## When the standard move is wrong
- A line of one word: it still holds 20 frames; do not chain it into
  its neighbour just to fill a gap.
- A broadcaster or client with its own table: that table wins; ask
  for it before the lock ([picture lock](picture-lock.md)).
- Rates other than 24: re-derive the half second; the 2 frame gap
  stays.
- Trap: moving an in-time to close a gap. It pulls the line off the
  audio.
