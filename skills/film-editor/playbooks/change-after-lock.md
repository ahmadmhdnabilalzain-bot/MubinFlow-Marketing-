# Playbook: change after lock

Verified: 2026-12-06

## Trigger

Anyone asks for a change to a signed `rough-cut`: the Director, the
reviewer, the client, a pass's maker, a claim change. Read
[picture lock](../frameworks/picture-lock.md) first.

## Steps

1. Say what is asked in one line and who asked. Done when the request is
   a sentence with a frame or a shot.
2. Classify it:
   - A: same-length swap or title text inside its hold: allowed, no new
     version of the rough cut, a note in the changelog. Text that needs a
     longer hold than the one locked is not A.
   - B: a title's timing or hold, nothing else: new version; the picture,
     grid and stems do not move; the composite re-runs only where the
     compositor built the title.
   - C: any shot's in, out, speed, order or position, or a new shot: new
     version; every pass in progress re-runs.
3. For a new version list what moves: the passes that must run again
   (grade for new shots, sound for any length change, composite for
   changed shots), the money (attempts, a new asset), the time. Done when
   each has a line.
4. Cheaper ways first, in this order: (a) replace a shot with another of
   equal length; (b) change a title or caption only; (c) trim and give the
   frames back from a gap in the same shot; (d) unlock, change, re-lock
   as v+1.
5. Say the cost to the Director before doing it. Never change a locked
   cut on a verbal request.
6. If a new version: build it from the signed one; keep the old
   timeline; sign-off again; tell each pass maker which shots and frames
   changed.
7. Record in the changelog: version, date, change, who asked.

## Decision points

- A change that touches a claim comes from `compliance` or the client:
  do it, quickly; a claim wrong on screen is the one change that cannot
  wait. If the new words do not fit the locked hold, ask the
  `copywriter` for a form that does, or move the rest to the caption and
  the end card, before you ask for class B.
- A change to the first two seconds after lock: it is a new version of
  the hook; consider a variant instead, for a test, and keep the master.
- A change request after release: the film is out; a new version is a
  new file for a new release, and the old is superseded.

## Quality gate

Each change has a class, a cost and a record.

## Failure modes

- A "one frame" trim that moves sound after it.
- Changing the picture in a pass.
- Re-opening for taste: the Director decides whether it is worth a new
  version.

## Effort

15 minutes to classify and cost; the change itself as its class.
