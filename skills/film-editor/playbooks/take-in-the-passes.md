# Playbook: take in the passes

Verified: 2026-12-14

## Trigger

The `rough-cut` is signed. The `colourist`, the `sound-designer` and,
where the production plan declares compositing, the
`compositor` each return a pass. They work side by side and none has a
signer; you are the one who puts them together and sees that each kept the
picture.

## Inputs

The signed `rough-cut` with its lock list and timeline; `grade-pass`
(look, per-shot rows, skin, consistency sheet); `sound-pass` (voice,
effects, music, mix with the target and the measure, stems);
`composite-pass` (shot rows with before and after). Checklist:
[passes and lock](../checklists/passes-and-lock-check.md).

## Steps

1. Check each pass names the rough-cut version it was made from. A pass
   from an earlier version is returned unread. Done when the three
   versions match.
2. Conform: lay each pass on the timeline: the grade as CDL or LUT by
   reference per shot, the composite shots in place of the original
   frames at the same in and out, the sound stems on their tracks
   [S19]. Done when every shot row has its source and its length equal
   the lock list's, frame for frame.
3. Length and sync: total frames equal the locked length. The stems
   start at frame 0 and end at the last frame. A pass that moved any
   picture is rejected with the frames that moved.
4. Joins after the grade: look at the last and first frame at each join
   again; the grade must not make a match cut miss. Done when each join
   has a line. A mismatch goes back to the `colourist` with the shot
   ids and the frame pair, not fixed by you.
5. Composite shots: look at each at full size, before and after; the
   shot's length and place are unchanged; the edges, shadow and grain
   look like their neighbours. Done when each has a line.
6. Sound: listen cannot be done by you; read the measure in the
   `sound-pass`: loudness and true peak against the platform's target
   (see the loudness file of the [video-editing](../../video-editing/SKILL.md)
   pack). EBU R 128 s1 is a broadcast reference for adverts: −23 LUFS
   programme loudness, short-term loudness at most −18 LUFS, true peak at
   most −1 dBTP [S9]. A feed plays louder than that and no social
   platform's figure is confirmed in this pack, so a film for a feed is
   not mixed to −23 on the strength of R 128; take the figure from
   [platform-specs](../../platform-specs/SKILL.md), or write `not
   confirmed`. Measure again on the export. Done when both numbers
   agree.
7. Put drafts together: `edit_render` mode `draft` for checking; the
   final comes from the finishing engine, not the draft engine
   [S19][S12]. Done when a draft with all three passes exists.
8. Look at the first 48 frames, the turn and the end again with the
   passes on. A pass that spoils the hook is a change request to that
   pass's maker.
9. Record the result per pass: accepted, accepted with notes, or
   returned with the reason in frames. Done when the three have a line.

## Decision points

- A pass wants a picture change (the colourist says a shot cannot be
  graded to match, the compositor needs a longer shot): that is a change
  after lock: [change after lock](change-after-lock.md).
- Sound wants a different music edit: the sound designer owns it; you
  move no picture.
- A pass is late and the film must go: deliver without it only if the
  Director agrees; write which pass is missing in the document.

## Quality gate

All three versions match; length equals the lock; each join and each
composite shot looked at; the loudness measured twice.

## Output

The conformed timeline and drafts, the pass log for the
`video-deliverable`.

## Failure modes

- Accepting a pass on its own sheet only: look at the film.
- Grade applied twice (once in the file, once by the CDL).
- Sound longer than the picture by a few frames: the tail is clipped by a
  platform.
- A composite shot one frame short: a flash at the join.

## Effort

45 minutes for three passes.

## Choosing

- **A change after lock** fits a pass that needs a picture change; the
  pass does not move the picture (see [change after
  lock](change-after-lock.md)).
- **The sound designer owns the music edit**; you move no picture.
- **Deliver without a late pass** only with the Director's agreement and
  with the missing pass named in the document.
- **Conform each pass to the locked frame list** and probe it before it
  enters: length in frames, rate, shot ids.
