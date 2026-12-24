# Playbook: fine cut and lock

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

The assembly stands and the rhythm is set; before the `rough-cut`
goes to the Creative Director. The names of the stages: assembly, working
cut, fine cut, then the signed rough cut, which is the lock
([picture lock](../frameworks/picture-lock.md)). The trim operations
(ripple, roll, slip, slide) are in the cut stages file of the
[video-editing](../../video-editing/SKILL.md) pack.

## Steps

1. Sweep the cut at full size, frame by frame at each join, with the
   contact sheet from `edit_render` mode `stills` [S19]. Done when each
   join has a line: kind, frames, what it hides.
2. Roll each cut to its best frame: on an action, a word, a beat. Rolling
   keeps every later position. Done when every cut is decided or
   marked "keep".
3. Trim the head of each shot to the first frame after the settle and
   the tail to the last frame before the drift
   ([faults](../frameworks/generated-faults.md)).
   Done when no shot shows its own start or end artefact.
4. Check speed and holds ([speed and time](../frameworks/speed-and-time.md)):
   each change has a percentage and a reason. Done when none is
   unnamed.
5. Check the first 48 frames and the last 36 as the viewer would: frame
   0 as a cover, the hook muted, the end held. Done when each passes the
   [rough-cut check](../checklists/rough-cut-check.md).
6. Check the length: within 12 frames of the plan's `seconds`. Done
   when the sum of shot lengths matches `lengthSeconds`.
7. Write the lock list: shot id, asset, in, out, speed, position, join,
   all in frames. Done when it is saved with the timeline.
8. Render the review copy with burned timecode and the draft: both
   referenced in the `rough-cut`.
9. Submit. After the signature do not touch the picture.

## Decision points

- A fault is left in because no edit hides it and the shot cannot be
  asked for again in time: write it in `openIssues` with its frames and
  the reviewer's name; do not bury it.
- A client wants to see it before lock: you never show the client; the
  `account-manager` shows a signed document. Their notes reach you as
  the client's words (`account-manager`, `other`, "Client's words:").
- The Director asks a change after you submit: it is before lock, so
  apply it and note the version.

## Quality gate

Joins decided; each shot trimmed to its window; lock list saved.

## Output

A locked picture: the signed `rough-cut` with its timeline and draft.

## Failure modes

- Rolling a cut and forgetting the sound moves under it.
- Trim by ripple in a timeline with titles and sound above: they
  drift. Use roll or lift.
- Review copy delivered by mistake: it has burned timecode and is never
  delivered.

## Effort

45 minutes after the working cut stands.

## Choosing

- **Leave a fault in `openIssues`** fits a fault no edit hides and a shot
  that cannot be asked for again in time; it names frames and a reviewer.
  Burying it is the rejected alternative.
- **Apply a Director's change before submission** fits any change before
  the signature; after the signature the change is a new version.
- **Trim by ripple** fits a cut with no passes running; **trim by roll or
  slip** fits a cut whose length must not move (after the grade or mix
  has begun); see [picture lock](../frameworks/picture-lock.md).
- **The client's view before lock** goes through the `account-manager`;
  it costs a version for every change they make.
- **Lock now** fits a film whose passes wait on the picture; **lock
  later** fits a film whose voice or music is still open (never lock
  before they are accepted).
