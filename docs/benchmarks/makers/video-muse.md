# Muse Video 2: how to write

Meta's guide and cookbook, read 2026-12-24, in our words. Fields:
[video-muse-road.md](video-muse-road.md). The owner's points:
[video-muse-owner.md](video-muse-owner.md).

## Order and wording

- Official: write it like a shot: who, where, what happens, the camera.
- Official: describe only what is seen and heard; notes to an editor
  ("add a title later") get rendered into the picture or sound.
- Official: say what is wanted, not what is not; naming an unwanted thing
  can bring it in. Plain "no speech" and "no music" are the exception.
- Official: keep the client's own wording; heavy rewriting makes it
  worse.
- Official: one idea a clip: one clear action or a short run of beats.

## Length, shots and clock

- Official: about 10 s gives the best quality and following.
- Official: a longer single take suits one continuous action with few
  beats; detailed scripts lose shots, gain cuts and reorder events.
- Official: split into clips of about 10 s when beats are many or a part
  may need redoing.
- Official: up to about 12 s in one take; 13 to 20 s in one take too,
  but with dialogue several clips are safer; over 20 s split, each part
  continuing the last.
- Official: from about 20 s a jump cut can appear; for one unbroken shot
  ask for "one continuous shot, no cuts" and check.
- Official: quick cuts at about 1.5 s a shot: at most about 16 shots a
  request; agree before dropping a planned shot or subject.
- Official: in a sequence, give each shot its opening picture beside its
  framing and cut words; describe the ending in the last shot's text.

## Camera and continuity

- Official: the camera must fit the action (no still camera on a sprint);
  fast moves and big motion lose fine detail.
- Official: name every prop held, say what has changed at the start of
  each shot, and keep fights and chases in short shots.
- Official: the model adds fill light; to hold a dark or contrasted look,
  attach a keyframe picture made first.

## People, references and layouts

- Official: tags `@Image1`, `@Video1`, `@Audio1` count from 1 by kind in
  attach order, are case-sensitive, and only name what is attached.
- Official: say what each reference is for; write "Maya from @Image1" at
  first mention, then the name; a short list of references helps.
- Official: a character or product wants several views (front, side,
  back, three-quarter, a face close-up, expressions for close acting,
  detail close-ups for graphics); single photos lose detail first.
- Official: pictures outweigh words; repair conflicting pictures first.
- Official: when detail matters, about 10 or fewer subject references; a
  cast above about 12 changes faces and accessories.
- Official: each subject keeps its own art style; give a creature or
  mascot a size and avoid "plush", "toy" or "small" unless meant.
- Official: a place picture needs its job said ("the whole scene takes
  place in @Image4"), else it may appear as a poster or screen.
- Official: a layout picture sets positions: call it a layout, ask for
  photorealism; never say render, mannequin, placeholder or Blender; turn
  it into a photoreal picture first for the best faces.
- Official: do not set grey-background sheets beside a layout picture.
- Official: keyframes (first, last, in between) each need a job; build
  them from the same pictures as the sheets; timed states are guidance.

## Sound, speech and on-screen words

- Official: characters may speak unasked: say "no speech" if unwanted;
  "no music" is sometimes ignored, so replace the track when it matters.
- Official: put dialogue in quotes with the speaker named, each line once.
- Official: name the speaker, the voice file and the exact line together;
  without a script the model may repeat the sample's words.
- Official: skip voice adjectives beside a voice file; 10 to 12 s of
  clean voice clones best; similar voices blend: one speaker a clip.
- Official: to reuse a soundtrack unchanged, end with its own line such
  as "Keep @Audio1's original audio unchanged."; put the original file
  back afterwards too. Not allowed when continuing a clip.
- Official: list lines or lyrics with times when lip sync matters.
- Official: off-screen speech in a source clip may move onto a face:
  silence it in the input and ask for a closed mouth.
- Official: words it must draw go in quotes, every one, with the surface
  and order, large enough to read; name the blank surfaces; say the
  lettering stays unchanged through moves; check every frame.

## Editing a clip

- Official: say the edit plainly; stacked "keep 100%, change only" lines
  can return the clip unchanged.
- Official: say "restyle @Video1, do not continue it" when a clip and a
  picture could read as a continuation.
- Official: a swap that looks pasted on: have the picture model remake
  one frame with the new person in the clip's light and sharpness, attach
  that too, and say what each picture is for.
- Official: remove burnt-in subtitles by asking, not by blurring first.
- Official: motion copy: keep the prompt short, keep the whole body in
  frame, and use several takes; each costs a full clip.

## Extending a clip

- Official: call the source "the previous video"; `@Video` tags name only
  attached reference clips.
- Official: describe only what happens next; start with "Hard cut to" for
  a new place or time, or ask for it to continue seamlessly.
- Official: pass the character references on every clip, and a voice file
  only on clips where that person speaks.
- Official: keep the same ratio through a chain; plan the whole scene
  before the first clip so later action has its props.
- Official: do not add the last frame as a picture on a continuous join.
- Official: fewer, longer extensions drift less in sound and colour;
  music may not carry over: lay one score on the finished cut.

## Takes and repair

- Official: results differ every time; judge more than one before
  blaming the words; refusals can also differ on a retry.
- Official: to fix a bad ending, cut at a pause, continue from the good
  part with the same words for what remains, join, and keep it only if it
  is clearly better.
- Official: faults and fixes: people in a row (give each a place), a
  place as a poster (name it the setting), a wrong speaker (bind voice and
  line), invented lettering (write the exact words or lay words on after).

## Realism habits

- Reported: write how a real phone would film the moment; let the camera
  arrive a beat late and a crowd react at slightly different moments.
- Reported: keep the product in use, not held up to the lens; let room
  noise sit over short spoken lines; leave nothing to read.
- Reported: try references only before a made first frame; a weak first
  frame spreads its faults. Look at two frames a second before keeping.
- Reported: a sound cue may be placed by time; the moment can vary.

## Arabic

- Reported: Meta's pages say nothing of Arabic speech or lettering: write
  the line in formal Arabic unless the client asked for a dialect, never an
  Emirati voice, keep it short, and put it through the Arabic gate (4me).
