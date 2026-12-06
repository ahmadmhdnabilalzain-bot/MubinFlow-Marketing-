# Picture-side artifacts

Read when writing a selects log, a paper edit or an edit decision
list. Each is defined so a person in any editor, or a renderer driven
by code, can carry it out from numbers and names alone. Examples use
the fictional Rimal Roastery.

Timecodes are `HH:MM:SS:FF` at the clip's frame rate, written
`HH:MM:SS.mmm` only in transcripts. Say the frame rate once at the top
of every artifact. A clip id is the file name without its extension.

## Selects log

Definition: the list of every usable moment in the raw footage, with a
grade for each, written once per shoot before any assembly. Done when
every raw clip is accounted for: listed with moments, or listed as
`reject` with the reason.

Fields per line:
- `id`: running number, `S001`.
- `clip`: clip id.
- `in`, `out`: timecodes of the usable moment, with handles of at
  least 12 frames each side where the clip allows. [judgment]
- `what`: one plain sentence of content.
- `speaker` and `words`: from the transcript, first and last words.
- `grade`: `A` use first, `B` use if needed, `C` cover only, `R` reject.
- `why`: the reason for the grade, from the list in choosing-takes.md.
- `flags`: `noise`, `clip`, `focus`, `exposure`, `wb`, `sync`,
  `legal`, `person-to-confirm`.
- `use`: hook, proof, step, quote, cut-away, close.

Filled example (24 fps):

```
S001 R014 00:00:12:08-00:00:19:20 Layla: "We roast on Monday and
  we ship on Tuesday." A  clean delivery, one breath  flags: -
  use: quote
S002 R014 00:00:31:00-00:00:35:10 Layla repeats the line, stumbles
  on "Tuesday" C  repeat of S001, weaker  flags: -  use: -
S003 R022 00:01:02:00-00:01:09:12 hands pour beans, steam, 4 s
  hold A  motion and light good  flags: exposure +0.3 stop  use:
  cut-away
S004 R031 00:00:00:00-00:00:41:00 street noise throughout R  speech
  unusable, air-conditioning hum and traffic  flags: noise
```

## Paper edit

Definition: the edit written as text before any picture is touched:
the order of selects with the words and the reason for each position.
Done when a person who has not seen the footage could read it aloud as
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
B2 claim    S001            2.5-9.0 s  "We roast on Monday and we
                                        ship on Tuesday."
B3 proof    S006 S007       9.0-21.0 s  roast date on the bag, box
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
and all its changes, and the events leave no gap or overlap except
where stated.

Fields per event:
- `n`: event number from 001.
- `track`: `V1`, `V2` (picture), `A1`, `A2` (sound).
- `clip`: clip id; `src_in`, `src_out`: source timecodes.
- `rec_in`, `rec_out`: positions on the timeline.
- `speed`: percent; 100 unless stated; `reframe`: crop or position as
  numbers (centre x, y in pixels of the source, scale in per cent).
- `transition`: `cut` unless stated, with length in frames.
- `audio`: level in dB, fades in frames, `J` or `L` offset in frames.
- `text`: the title sheet row id, if any.
- `note`: why, in a few words.

Filled example (24 fps, 1080 by 1920 vertical master):

```
001 V1 R022 01:02:00-01:04:12 rec 00:00:00:00-00:00:02:12 100%
    reframe x540 y960 s100  cut  audio A1 -12 dB fade in 6f
    note hook, steam
002 V1 R014 00:00:12:08-00:00:19:20 rec 00:00:02:12-00:00:09:20
    100% reframe x520 y980 s112 cut  audio A1 0 dB  L-cut 8f
    text T01  note claim
003 V2 R022 01:05:00-01:05:48 rec 00:00:03:00-00:00:05:00 100%
    cut-away over event 002, audio none  note covers a breath
```

## Failure modes

- A selects log with no rejects: the log is a wish list; list the
  rejects and why so nobody searches them again.
- A paper edit whose lines were never in the transcript: quote exactly
  or mark `rewritten, needs re-record`.
- An EDL with handles missing: the next editor cannot extend a cut.
- Reframe values in per cent of an unnamed size: state pixels and the
  source resolution.
