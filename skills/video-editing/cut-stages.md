# Stages of a cut, trim operations, and structure devices

Read when planning how an edit progresses, choosing a trim, nesting a
section, or deciding between montage, parallel editing and cross-cutting.
Inputs: shot boundaries (3), transcript (1), cut difference scores (10),
the paper edit (artifacts-picture.md). How a cut feels is
`viewer-or-check` (inputs.md). Numbers are starting points. [judgment]
Motion graphics and compositing are the
[motion-design](../motion-design/SKILL.md) pack's.

## The four stages

Name the stage in every note and every version so everyone knows what may
still change.

1. **Assembly**: the selects laid in the paper-edit order, untrimmed.
   Decided: which selects are in. Frozen: nothing. Done when every beat
   of the paper edit has a select or a named gap.
2. **Rough cut**: beats trimmed to their content, in order, at about the
   target length plus 10 to 20 per cent. Decided: order and content of
   beats. Frozen: the story sentence and the claims. Done when the story
   reads aloud from the transcript.
3. **Fine cut**: trims to the frame, J and L cuts, cut-aways, rhythm,
   transitions. Decided: every cut point. Frozen: the order and the
   words. Done when the length is within 0.5 s of target and the check
   items for pace and cuts pass (final-check.md).
4. **Picture lock**: no change to picture timing. Decided: everything in
   picture. Frozen: all cut points and the total length. Sound design,
   mix, grade, titles, captions and delivery proceed from the locked
   picture; the lock is recorded as a version with a status
   (media-management.md).

## What a change after lock costs

A change after lock moves everything built on the picture. A one-frame
trim anywhere shifts sound sync after that point, caption times, title
timecodes, music joins, and any grade notes keyed by shot. List what the
change touches before agreeing:
- sound: re-sync the sound after the edit, re-cut music joins, re-measure
  loudness (inputs 4, 8, 12);
- titles and captions: re-time every row after the change;
- colour: re-match if a new shot enters;
- delivery: re-export every destination and re-run the check report.
Cheaper ways, in order: (1) replace a shot with one of equal length, so
nothing moves; (2) change only a title or a caption; (3) trim and give the
frames back from a non-essential gap in the same shot; (4) unlock, change,
and re-lock as a new version. State the cost to the client in effort and
time before doing it. Never change a locked cut without a version bump and
a change log.

## Trim operations by name

Use the operation that touches only what must change. Premiere's help
describes dragging across two clips as a rolling trim. [S45]
- **Ripple**: trim one side of a cut; everything after it moves and the
  total length changes. Use to tighten or extend, and when the length
  change is wanted.
- **Roll**: move the cut point between two clips; one gains what the other
  loses; total length and every later position stay. Use to shift where a
  cut falls (for a J or L cut, or to hit a word) without moving anything
  else. [S45]
- **Slip**: change which part of a clip shows, keeping its place and
  length. Use to find a better moment in a shot that already fits.
- **Slide**: move a clip along the timeline while its neighbours absorb
  the change; the clip's content and length stay. Use to re-place a
  cut-away without altering the host shot.
- **Lift**: remove material and leave a gap; nothing after it moves. Use
  to delete but hold sync with other tracks, or to leave space for a
  replacement.
- **Extract**: remove material and close the gap; later material moves
  earlier. Use for dead air and repeats, after checking what it shifts on
  other tracks (use sync lock or lift when sound or titles sit above).
Failure mode: rippling the picture track alone knocks sound and titles out
of sync; ripple all tracks together or lift.

## Nested sequences

- A nested sequence (compound clip) turns a section into one clip. Use it
  for a repeated block (an intro), for a grade or effect applied to a whole
  section, to hold a multicam scene (sync-and-multicam.md), or to keep a
  busy timeline readable.
- Costs: edits inside are hidden; interchange and conform can lose or flatten
  them (conform-and-interchange.md). Flatten or check before hand-over and
  before the check report, and name nests by section and version.
- Do not nest to hide a fix you cannot explain.

## Montage, parallel editing and cross-cutting

Pick by what the story needs; each costs screen time.
- **Montage**: a run of short shots that compresses time or builds an
  impression (roast, pack, ship, deliver). Shots of 1 to 2 s, cut on the
  beat of the music or the rhythm of the line, one idea per run, a payoff
  shot at the end. Serves a process or a passage of time. Fails when the
  shots show no progress.
- **Parallel editing**: two lines of action alternate to compare or build
  (the customer's morning, the roaster's morning). Switch every 2 to 4 s;
  each line needs setting up in its first appearance. Serves a contrast or
  a claim told from two sides. Fails when one line has no payoff.
- **Cross-cutting**: two simultaneous actions in different places cut
  together until they meet (the courier heading out, the customer
  waiting). Serves suspense and a shared payoff. Needs the meeting as the
  end; in a 15 or 30 s piece use it only if the meeting can be reached
  without cutting the claim. Fails when it delays the claim.
- Test each: remove the device and ask whether the viewer loses anything
  (storytelling.md). If not, it is decoration.

## Failure modes

- Locking early to please a schedule, then reopening for every comment:
  agree what each stage allows, in writing.
- Calling a rough cut fine: a fine cut has every cut point decided.
- Sliding a cut-away and exposing a jump in the host shot.
- Montage as filler for missing coverage (problem-solving.md).

## Choosing

Craft practice [judgment]; confirm against the brief.

- A short social cut: one pass for assembly and rough cut together, a
  fine cut, then lock; four named stages are for longer work.
- A film with client approvals: lock the picture before sound and grade;
  a change after lock costs the sound and colour already done.
- A late client change: ask what it moves (the list above) before
  agreeing a time; a same-length swap is cheap, a trim or reorder is not.
- Montage against parallel cutting: montage for time passing or
  accumulation; parallel only where two lines of action meet.
