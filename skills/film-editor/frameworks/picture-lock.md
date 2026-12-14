# Picture lock

Verified: 2026-12-14

Read to know what the signature on a `rough-cut` holds, what the
three passes can rely on, and what a change costs. The general stages of
a cut and the cost of change are in the cut stages file of the
[video-editing](../../video-editing/SKILL.md) pack; here the path is
different: the lock is the rough-cut's sign-off, and the grade, sound and
composite passes start from it and run side by side.

## What the lock holds

- Every shot's asset, in and out, speed and position, in frames.
- The total length and each shot's length.
- The order of shots and the join kinds.
- The timing of every word on screen, to the frame, against the voice.
- The beat grid and the places that need sound (a drop, a rise).
- The `timelineRef`: the timeline file at that version, in the
  suite's form [S19]; it can be written as OTIO, FCPXML or an EDL, and the
  source range of each clip is in it [S7][S8].

## What the passes may rely on

- The `colourist` grades per shot, so a shot's id and its frames do not
  move. A change of one shot's length is allowed only if no neighbour moves.
- The `sound-designer` builds the mix against the length and the grid. A
  one-frame change moves every sound after it.
- The `compositor` works on named shots and frame ranges.

## Allowed after the lock

- Replace a shot by another of exactly the same length and the same
  join, from an accepted asset (nothing moves): class A, a new version
  built from the signed one and signed again; the passes keep their work.
- Change a title's text, not its timing, within its hold: class A too.
- Re-grade, re-mix and re-composite inside the passes.
- Add a version for another platform that cuts the locked film shorter,
  as its own `rough-cut` version row; it is not a change of the master.

## Not allowed (a new version of the rough cut)

- Any change of length, order, in or out of any shot.
- Any change of the speed of a shot.
- A new shot.

A new version re-opens every pass that was started. Say the cost before
agreeing: what moves, which pass re-runs, what it adds to the money
reserved, how long. See [change after lock](../playbooks/change-after-lock.md).

## Recording the lock

- The `rough-cut` is signed by the `creative-director`; its date is the
  lock. The version is never edited after: the next version is v+1.
- Keep the working timelines of all earlier versions; a rejected
  attempt may be needed again after a claim changes.
- Export a frame-numbered review copy for the passes (burned timecode,
  never delivered).

## Failure modes

- Locking to meet a schedule and reopening for every comment.
- A "small" trim in the sound pass that moves picture: the sound
  designer never changes picture; asks for a new version.
- Locking before the voice and music assets are accepted: the cut then
  has to move to them.
- A lock with no frame list: the passes cannot find the shots.

## Choosing

- **Lock at the rough cut's signature** fits any film that has a grade,
  a mix or a composite pass to run beside it. It does not fit a
  one-person, same-day social edit with no pass to protect: the
  `same-day-event-edit` playbook fixes its own end.
- **Lock before the voice and music are accepted** never fits: the cut
  moves to them. Wait, or lock a version that says which assets are
  still open and re-open it only through a new version.
- **Replace a shot at equal length** fits a faulty generated shot found
  late. It does not fit a shot with a different join or a different
  speed: that is a new version.
- **A new version row** fits a change of length, order or speed. Say the
  cost first (what moves, which pass re-runs, the added time); the near
  alternative, a quiet trim in the sound pass, is rejected because it
  moves every sound after it.
- **A shorter platform cut as its own row** fits a 15 or 30 second
  version of a locked master; it is not a change of the master.
