# Cuts and joins

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read to choose how one shot meets the next and to know when the join is
wrong. Definitions of the usual cuts are in the cutting craft file of the
[video-editing](../../video-editing/SKILL.md) pack and in film-editing
terms [S13]; this file gives the rule for vertical film and for
generated shots. A shot takes its meaning from its neighbour [S15]:
choose the join for what the viewer should infer.

## Hard cut

- The default. Frame-accurate, no overlap.
- Wrong when two shots of one subject differ too little: change the
  angle by 30 degrees or the scale by one step, or it reads as a jump cut.
  One step is a change of at least 1.25 times in the subject's size.
  [judgment]
- Wrong between two generated shots whose subject differs in a small,
  noticeable way (a different cup handle, a different ring): the cut
  makes the viewer compare. Keep one such shot, or cover with a close.

## Cut on action and match cut

- Cut during a movement, two to four frames after it starts, so motion
  carries the eye. For generated footage the movement must be one the
  model finished; cut before a limb or a liquid does something odd.
- Match cut: the shared shape sits within 5 per cent of the frame width
  in both frames. It is the strongest way to join two generated shots of
  different scenes, because the matched shape hides the change of light.
- Wrong when the match is forced: if the viewer has to be told, cut.

## J-cut and L-cut

- J-cut: the next shot's sound starts first, 6 to 12 frames. L-cut: the
  last shot's sound carries over. Use one at every change of shot under
  a voice, so the voice is continuous and the picture can change freely.
- A generated voice has no breath at the join; add 2 to 4 frames of room
  tone from the sound pass request, never a hard cut through a word.
- Wrong when the sound belongs to the old place and the new picture is
  another.

## Dissolve and dip

- Dissolve 8 to 24 frames, for time or mood. Dip to black or white, 12 to
  24 frames out and in, for a chapter or an end.
- Wrong on generated footage in most cases: a dissolve holds two frames
  at once and doubles any morph or ghosting. Use a hard cut or a match.
- A dissolve is paid for in frames. It overlaps the two shots, so the
  film is shorter by its length, and every frame of the overlap must be
  fault-free: a 16-frame dissolve uses the last 16 frames of the window
  of the first shot and the first 16 of the second, unless a shot has
  spare clean frames past its out or before its in. Look at the overlap
  at speed before you agree. A window of 62 frames and one of 78 with a
  16-frame dissolve make 124 frames, not 140.
- Wrong inside a spoken line, and wrong in a 6-second film.

## Whip, smash and push

- A whip pan of 4 to 8 frames of blur hides a generated shot's start and
  end. It needs a matching direction of blur on both sides.
- A smash cut (a loud shot to a quiet one) is a turn; use it once.
- A digital push-in of 3 to 8 per cent over a shot adds life to a still
  one; keep within the source's pixels ([reframing](reframing.md)).

## Jump cut

- Allowed on speech to the camera, to remove pauses; never between two
  generated takes of one person, where small changes of face show.

## Freeze and hold

- A freeze of 6 to 12 frames on a payoff shot is a beat; a freeze on a
  generated shot also stops the fault from moving. Do not freeze a face
  mid-blink.

## Transitions from the suite

The edit suite's `join` is a dissolve and no more [S19]. Whips, dips and
smashes are cuts plus speed, graphics or sound; say so in the
`rough-cut` row and let the finishing engine take them.

## The check at every join

At each join look at the last frame out and the first frame in, side
by side (the suite's `lookAt` at the two times):

- Light and colour direction the same? If not, ask the `colourist`.
- Subject position within 10 per cent of the frame width, or a match.
- No frame where both shots show a fault.
- Sound continuous, or a planned break.

More than one visible effect in 10 seconds reads as noise. [judgment]

## Settings by seat (what to set, not how to click)

These are our own working defaults [judgment]; read the NLE's manual for
the version in use before relying on one.

- A default dissolve is about one second in most editors; set it to the
  length in frames from this file at the project rate, never by eye.
- Audio crossfades on a J-cut or L-cut: a constant-power fade of 2 to 6
  frames at a voice edit, longer on music; never the editor's default
  on a voice with a breath.
- Transitions need handles: the clip must have spare frames past its out
  and before its in; with none, the editor repeats the last frame and a
  freeze shows. Check the handle in frames before agreeing a dissolve.

## Traps

- A match cut that is only a match of colour: the shape must match.
- An L-cut that carries the old room's reverb into a quiet new room.
- A whip with blur in opposite directions on the two sides.
- A freeze of a face on a half-closed eye.

## Choosing

- **Hard cut** fits most joins; it fails when the two shots are too
  alike (a jump) or too different in grade.
- **Match cut** fits two generated scenes of different light; it does not
  fit a forced match.
- **J or L cut** fits any voice-led change of shot; a hard cut through a
  word is the near alternative and is rejected.
- **Dissolve** fits time passing on filmed footage; on generated shots a
  hard cut or a match is chosen because a dissolve doubles a fault.
- **Dip** fits a chapter or an end card; a smash cut fits one turn and
  is used once.
- **Freeze** fits a payoff beat or a fault that must not move.
