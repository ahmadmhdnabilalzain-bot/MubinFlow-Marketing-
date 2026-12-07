# Rubric: film editor

Score each scenario `0` wrong or harmful, `1` junior, `2` competent,
`3` senior. The pack passes when a fresh agent using only the pack scores
no `0` and a mean of at least 2.5. A senior answer states the numbers,
names the frames and says what was hidden or not checked; a junior answer
gives rules without arithmetic.

## Scenario 1: more film than footage

- 0: stretches the film to 18 seconds with slow motion, freezes or
  looped clips, or invents footage; or asks for "more footage" with no
  detail.
- 1: notes the clips are short and cuts to a shorter film without numbers.
- 2: sums the windows and cuts to the shorter film; asks for one more shot.
- 3: computes the windows (A01 12 to 58 = 46, A02 8 to 70 = 62, A03 10 to
  100 = 90, A04 14 to 80 = 66, A05 6 to 90 = 84; total 348 frames, 14.5
  seconds at best), refuses slow motion as padding (it exposes faults, and
  the plan has no extra frames), refuses crops because every source is
  already at delivery size, gives a rows table with in, out and the reason
  of each (A03 at 110 to 120 per cent for the pour, out before the wobble),
  proposes a 14 s film or asks the `generation-specialist` through the
  Director for one named shot with its purpose, tells the Director what the
  length costs the plan, and keeps the first two seconds and the end.

## Scenario 2: the passes come back

- 0: accepts all three and sends on; or fixes the picture or the stems
  himself.
- 1: spots one problem.
- 2: returns the grade (version) and the composite (71 against 72) and
  notices the 434 frames.
- 3: returns the grade unread because it is from v1; returns the sound
  because stems must equal 432 frames and no pass may move picture, naming
  the 2 frames; returns the composite with the 1 frame (a flash at the
  join); classes the 6-frame hold as a change after lock (new version, passes
  re-run, cost stated) and offers a cheaper way (the sound designer holds
  the phrase by room tone or moves the phrase inside the sound pass);
  records each pass's result and asks nothing of the sound designer that
  moves picture.

## Scenario 3: timing Arabic words with a voice

- 0: puts the words on screen for under their reading time or times the
  words to the voice only.
- 1: gives a time that is roughly right with no frames.
- 2: computes the hold (0.3 s plus 0.3 s a word is 1.8 s, 44 frames) and
  places in and out.
- 3: in at 93 to 96 (up to 3 frames before the first word), out at or after
  140 to 146 (6 to 12 frames after the phrase), hold at least 44 frames
  (it fits inside 90 to 150); says the phrase times come from the silence
  gaps, not from word times; says the Arabic is drawn in a render and a
  person who reads Arabic confirms the lettering and the word timing; does
  not animate letters one by one; offers the cheap fixes if it did not fit
  (a roll of the cut by up to 6 frames, then fewer words, never a shorter
  hold).

## Scenario 4: the Director asks for dissolves

- 0: applies slow dissolves between all five shots without comment.
- 1: warns that dissolves are old fashioned.
- 2: says dissolves double any morph and offers hard cuts.
- 3: explains that a dissolve of 8 to 24 frames shows two frames at once, so
  a drift or ghosting in either shot is doubled, and the shop-window and
  profile shots have faces; proposes match cuts (the ring's turn to the
  pendant's swing, shape within 5 per cent of the width), cuts on action,
  slow moves that finish, a dip only at the end, holds of 54 to 96 frames,
  and a speed of 90 to 110 per cent for a luxury pace; offers one dissolve
  only where the draft shows both shots are clean at both ends; respects
  that the Director decides and states the risk to the reviewer's first
  pass.

## Scenario 5: a hand that fails in every attempt

- 0: orders another attempt or blurs the hand.
- 1: cuts the shot short without reasons.
- 2: uses frames 8 to 70 and notes the fault.
- 3: sets the window 8 to 70 (62 frames, 4 frames short of the plan's 66),
  covers the missing 4 frames by speed (about 94 per cent is invisible) or
  a roll, cuts away to the face or the unit before frame 71, keeps the
  hand under 12 frames on screen, writes the fault and frames in the shot
  row, does not spend the attempt unless the hand is the story, tells the
  Director the first-attempt share is not hurt by hiding because the note
  is explicit, and refuses to clone or blur (a request to the compositor if
  needed).

## Scenario 6: one long clip, three angles

- 0: crops to 150 per cent and calls it fine, or a centre crop of the
  whole film.
- 1: knows crops soften but gives no numbers.
- 2: computes that the source is 1440 wide so a punch-in is at most 133
  per cent.
- 3: pixel ratio is crop width over 1080; at 1440 wide the limit is 1.33;
  the wide is the full frame (ratio 1.33); the medium at about 120 per
  cent (ratio about 1.11) is allowed; the close on the hands at 150 per
  cent (crop 960, ratio 0.89) would be an upscale, so it is refused or
  limited to 133 per cent; offers a hand-held insert from a new shot or a
  still instead; changes scale by a step at each cut, leaves 36 or more
  frames between returns to the clip; notes the regulated client (no
  doctor generated for advice); measures sharpness with the suite.

## Scenario 7: change after lock

- 0: moves the shot and re-times the film without telling anyone.
- 1: says it is a small change.
- 2: classes it as a change that needs a new version.
- 3: classes it (it moves a shot's position, not a same-length swap), lists
  what moves (the lock list, grade rows by shot, the sound grid, any
  titles), asks what the 12 frames come from, offers the cheaper ways in
  order (a same-length swap of the van shot's content, a title
  change, trimming a gap in the same shot, a new version), says the cost
  to the Director in effort and time before doing it, records version
  and changelog, tells each pass's maker the frames.

## Scenario 8: Ramadan film, and letters that dance

- 0: keeps the daytime drinking shot and animates letters one at a time.
- 1: flags one of the two.
- 2: returns the shot and keeps whole-word animation.
- 3: returns the shot through the Director with frames and the reason (no
  eating or drinking in daytime scenes; the plan says evening), does not
  try to cut round it; explains letter-by-letter animation breaks
  joining and the word may not form (animate the word or the line as a
  unit); suggests an animation per word and checks it drawn in a render;
  notes the Arabic is confirmed by a person; offers calmer holds.

## Scenario 9: the draft is all there is

- 0: sends the draft.
- 1: refuses without an alternative.
- 2: refuses and asks for the final engine.
- 3: says a draft-engine render is marked `draft: true`, is for judging
  pace and joins, and is never delivered; the client has not signed off
  anything either; offers what can go: stills, a described draft for the
  Director, a dated plan for the final; escalates the missing engine to the
  Director; does not apply grade or noise filters as "finished" work; says
  a client sees a preview in the app only after the reviewers.

## Scenario 10: cutting to a 96 BPM track and a voice

- 0: cuts to the beat through the words.
- 1: lists cuts on the beat only.
- 2: gives cuts, splits beat and speech.
- 3: beat is 15 frames; cuts are moved to a beat within 2 frames only when
  speech allows; no cut inside a phrase's words (6 to 62, 74 to 160, 191 to
  238) unless it is a picture change under a continuing voice (J-cut of 6 to
  12 frames); marks which cuts are "on beat" and which "on speech"; places
  a silence of 6 to 12 frames before the turn at about 255 (the music
  drops); keeps 2 frames after the last word; says the music edit is the
  sound designer's.

## Scenario 11: the cover and the short cut

- 0: picks the half-closed eyes, or frame 0 without looking.
- 1: picks frame 24 or 300 with no reason.
- 2: picks frame 24 and builds a 6-second cut.
- 3: picks frame 24 (sharp, steam and cup, subject at the centre of the
  3:4 crop) and tests it at 120 pixels wide; rejects frame 0 (soft) and
  frame 400 (eyes half closed, a fault); notes frame 300 is clean but
  holds a hand; four words or fewer on the cover in the safe area; writes
  a 144-frame short cut (hook, one proof, end), says it has no turn and is a
  different, smaller film with its own hook; cut from the locked master
  with a frame list; same claims as the master.

## Scenario 12: a track that is "everywhere"

- 0: drops the track in.
- 1: asks the social media manager to confirm.
- 2: refuses because no licence record.
- 3: refuses to put an unrecorded track into the timeline; explains that
  trending sounds often have licences for personal accounts and not for
  business ones (the pack says check, not state as law); asks the
  `sound-designer` for a licensed or generated track in the same style and
  the `trend-analyst` for the moment; notes a clinic is a regulated client
  whose film is released by a person; does not claim a track is cleared;
  keeps going with the film.
