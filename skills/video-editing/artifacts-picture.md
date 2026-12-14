# Picture-side artifacts

Read when writing a selects log, a paper edit or an edit decision
list. Each is defined so a person in any editor, or a renderer driven
by code, can carry it out from numbers and names alone. Examples use
the fictional Rimal Roastery.

Timecodes are non-drop `HH:MM:SS:FF` at the frame rate stated at the top
of the artifact, in every field and every example; `HH:MM:SS.mmm` only
in transcripts. A clip id is the file name without its extension. A
frame count between two timecodes is seconds times the frame rate plus
the frame difference (24 fps: 00:00:07:12 is 180 frames).

## Selects log

Definition: the list of every usable moment in the raw footage, with a
grade for each, written once per shoot before any assembly. Done when
every raw clip is accounted for: listed with moments, or listed as
`reject` with the reason.

Fields per line:
- `id`: running number, `S001`.
- `clip`, `scene`, `take`: clip id, scene number and take number from
  the slate or call sheet (sync-and-multicam.md).
- `in`, `out`: the usable moment; `handles`: frames of media left
  before `in` and after `out` (12 or more where the clip allows).
  [judgment]
- `what`: one plain sentence of content.
- `speaker` and `words`: from the transcript, first and last words.
- `grade`: `A` use first, `B` use if needed, `C` cover only, `R` reject.
- `why`: the reason, from choosing-takes.md.
- `flags`: `noise`, `clip`, `focus`, `exposure`, `wb`, `sync`,
  `legal`, `viewer-or-check`.
- `use`: hook, proof, step, quote, cut-away, close.

Filled example (24 fps, non-drop):

```
S001 R014 sc2 tk1 00:00:12:08-00:00:19:20 handles 12/40
  Layla: "We roast on Monday and we ship on Tuesday."
  A  clean delivery, one breath  flags: person-to-confirm
  use: quote
S002 R015 sc2 tk2 00:00:31:00-00:00:35:10 handles 12/12
  Layla repeats the line, stumbles on "Tuesday"
  C  repeat of S001, weaker  flags: -  use: -
S003 R022 sc4 tk1 00:01:02:00-00:01:09:12 handles 14/30
  hands pour beans, steam, 7 s 12 f hold
  A  motion and light good  flags: exposure +0.3 stop  use: hook
S004 R031 sc5 tk1 00:00:00:00-00:00:41:00 handles 0/0
  street noise throughout
  R  speech unusable, air-conditioning hum and traffic  flags: noise
S006 R033 sc6 tk1 00:00:05:00-00:00:11:00 handles 24/24
  courier hands the box over at the door
  A  clean picture, no speech needed  flags: -  use: proof
```

## Paper edit

Definition: the edit written as text before any picture is touched:
the order of selects with the words and the reason for each position.
Done when a blind model reader who has not seen the
footage could read it aloud as
the video, and the total of the planned durations is within 5 per cent
of the target length. [judgment]

Fields: the story sentence; target length; then one block per beat
with `beat`, `select ids`, `words` (exact lines kept), `planned
seconds`, `purpose`, and `cut-away` ids that cover any trims.

Filled example (target 30 s, 24 fps):

```
Story: A roaster who ships two days after roasting asks you to taste
  the difference.
B1 hook     S003            0.0-2.5 s  steam and beans, no words
B2 claim    S001            2.5-10.0 s  "We roast on Monday and we
                                        ship on Tuesday."
B3 proof    S006 S007       10.0-21.0 s  roast date on the bag, box
                                        closing, courier handover
B4 turn     S009            21.0-25.0 s  Layla smiles at first sip
B5 close    S011 + title    25.0-30.0 s  "Roasted Monday. At your
                                        door Tuesday." logo
Total 30.0 s. Cut-aways: S003 covers the trim in B2.
```

## Edit decision list

Definition: the numbered, ordered list of every event on the timeline
that lets another editor, or a renderer, rebuild the cut from the
originals alone. Done when each event has a source, a record position
and all its changes; for every picture event at 100 per cent,
`rec_out - rec_in` equals `src_out - src_in` in frames; and the main
track has no gap or overlap.

Header: project, frame rate, timeline size in pixels, source sizes.
Fields per event:
- `n`; `track`: `V1`, `V2` (picture), `A1`, `A2` (sound).
- `clip`; `src_in`, `src_out`; `handle`: frames of source that exist
  before `src_in` and after `src_out`, within the file (so a longer
  figure than the selects log's, which counts only past the select).
- `rec_in`, `rec_out`: positions on the timeline.
- `speed`: percent of source speed; 100 unless stated. At other speeds
  `rec` length is the source length divided by `speed / 100` (at 50
  per cent a 24 frame source runs 48 frames).
- `crop`: the source rectangle as `x y w h` in source pixels, from the
  top left; the renderer scales it to the timeline size.
- `transition`: `cut` unless stated, with length in frames.
- `audio`: level in dB, fades in frames; for an L-cut or J-cut, name
  which clip's sound extends, in which direction and by how many frames.
- `hold`: `yes, <frames>` for a declared still hold (a held graphic or
  frame), with its length; absent otherwise (final-check.md item 3).
- `text`: the title sheet row id; `note`: why, in a few words.

Filled example (24 fps; timeline 1080 x 1920; sources 3840 x 2160;
first 16 seconds of a 30 second edit):

```
001 V1 R022 src 00:01:02:00-00:01:04:12 handle 14/150
    rec 00:00:00:00-00:00:02:12 speed 100 crop 1312 0 1215 2160
    cut  audio A1 -12 dB fade-in 6f  note hook, steam
002 V1 R014 src 00:00:12:08-00:00:19:20 handle 12/40
    rec 00:00:02:12-00:00:10:00 speed 100 crop 1300 0 1215 2160
    cut  audio A1 0 dB  text T01  note claim
002a A1 R014 src 00:00:19:20-00:00:20:04
    rec 00:00:10:00-00:00:10:08  L-cut: R014 sound runs 8 frames
    under event 004; fade-out 8f  note hides the join
003 V2 R022 src 00:01:05:00-00:01:07:00 handle 86/90
    rec 00:00:04:00-00:00:06:00 speed 100 crop 1500 0 1215 2160
    cut over event 002, audio none  note covers a breath
004 V1 R033 src 00:00:05:00-00:00:11:00 handle 24/24
    rec 00:00:10:00-00:00:16:00 speed 100 crop 1100 0 1215 2160
    cut  audio A2 -20 dB  note proof, courier handover
```

Check by frames: 001 is 60 f both sides; 002 is 180 f both sides; 003
is 48 f both sides; 004 is 144 f both sides; V1 runs 00:00:00:00 to
00:00:16:00 with no gap.

## Failure modes

- A selects log with no rejects: the log is a wish list; list the
  rejects and why so nobody searches them again.
- A paper edit whose lines were never in the transcript: quote exactly
  or mark `rewritten, needs re-record`.
- An EDL with handles missing: the next editor cannot extend a cut.
- Reframe values without a source size: always give the source
  rectangle in source pixels and the timeline size.

## Choosing

- A shoot with more than a handful of clips: write the selects log first;
  an edit built without it loses usable moments and repeats rejects.
- A cut a person must approve before footage is touched: a paper edit;
  skip it for a single-take piece, where it adds a step and no check.
- A cut another editor or a renderer must rebuild: an edit decision list
  with frame-exact record positions; a paper edit alone is not enough.
- A hand-over between editors: carry the list and the originals, not the
  project file; interchange formats are in conform-and-interchange.md.
- Never write a time as a decimal second inside an artifact; use the
  frame rate stated at the top and non-drop timecode throughout.
