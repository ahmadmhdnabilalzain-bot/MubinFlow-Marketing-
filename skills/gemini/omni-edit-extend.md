# Omni: editing, extending, references

Verified: 2026-12-14 (page re-read; no change to the figures). Page: [S1].

## Editing a film

- A model-made film: send `previous_interaction_id` with the new
  instruction; no re-upload. It needs the first call to have
  `store=true` [S1].
- An uploaded film (up to 15 s): upload with the Files API, pass
  `{"type":"video","uri":...}` and the instruction [S1]
  (`files-api.md`). Not available in the EEA, Switzerland or the UK [S1].
- Every turn produces a new film (a new paid generation) [S1].
- Voice editing is not supported [S1].
- Reference videos are only for new films, not for edit or extend;
  reference images work for generation, edit and prompt-based
  extension [S1].
- Short prompts win: "Make this video anime", "Change the lighting to be
  more dramatic", "Put a fashionable hat on this person" [S1].
- Add "Keep everything else the same" to hold the rest [S1].
- Avoid long descriptive edits: they cause unintended changes. Replace
  "remove the cell phone ... and fill in the background" with "Make the
  phone invisible. Keep everything else the same." [S1]

### What to check after an edit [judgment]

Compare first and last frames with the source at the same timestamps:
unchanged regions should match; faces, logos and text are the first to
drift. Re-run the check on every turn, because drift accumulates.

## Extending a film

- Appends 3 to 10 s per turn (default 10 s) to the end, up to 30 s
  total. Prepending or extending the middle is not possible [S1].
- Uses the last 10 s of the input as context; earlier frames are kept.
  A character seen only earlier must be named again or passed as a
  reference image [S1].
- Some of the final input frames are edited to make the join seamless;
  cut the join point out of any approved section [S1][judgment].
- Spoken dialogue: supported when extending model-made films by
  `previous_interaction_id`; not supported on an uploaded film where
  someone is talking, unless the character stays silent [S1].
- Extending an uploaded film is not available in the EEA, Switzerland
  or the UK; extending model-made films works everywhere [S1].
- Prompt: "Extend this video", "The scene continues", "Continue the
  scene: the camera pans across the mountains"; say if the audio should
  change ("The music continues into the chorus") and whether a cut to a
  new scene follows [S1].
- Timecodes inside an extension start at 0 s of the added part, so a cut
  "after 2s" on a 10 s film lands at 12 s [S1].

## Character and product consistency

- Up to 6 reference images (3 per character, 2 characters) keep likeness,
  clothes and objects across shots [S1].
- Say in the prompt what each image is for: "the woman in the first
  picture", "the bottle in the second picture is the product" [S1].
- Upload and edit of images with some recognisable people is not
  supported; images with minors are unsupported in the EEA, Switzerland
  and the UK [S1].
- A real person's likeness is the client's and the person's decision: waits for
  the client's release (release level, LEDGER 4a) (`terms-and-rights.md`).

## Long films

Total 30 s from one thread. For 45 or 60 s ads, make separate 10 to 15 s
films with the same references and join them in the edit; Omni does not
promise the same room, face or grade across separate calls [S1]
[judgment].

## Costs

Each edit or extension turn bills a full generation at the turn's
duration and resolution (`prices-and-quotas.md`) [S3][judgment].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Re-read note (2026-12-14)

The page was read again today: model string, 3 to 15 s, 6 reference
images, the 10 s look-back, the 30 s total and the regional limits
are unchanged [S14611]. One setting to keep in mind: add `"task"` in
`video_config` (`edit`, `extend` and the rest) only if plain prompting
fails to trigger the mode, because the field adds strict constraints
[S14611].

## Traps

- Editing a film made with `store=false`: there is no
  `previous_interaction_id` to continue from; the film is gone as a
  thread. Set `store=true` on the first call of any film that may be
  revised.
- Extending past a face that left the frame 12 seconds ago: it is
  outside the look-back; name it again or pass its image.
- Treating a 30 s extended thread as one approved film: the join
  frames are re-edited; approve the whole file again.
- Editing a client's own footage for a client in the EEA, the UK or
  Switzerland: not available; the route is a different tool.

## Choosing

- A 6 s product loop that needs one change (colour, background): an
  edit turn with "keep everything else the same", not a new generation.
- A 25 s story ad: first film 10 s, then two extensions of 7 and 8 s
  from the same thread, with the reference image repeated each turn.
- A 45 s or 60 s spot: separate 10 to 15 s films with shared
  references joined in the edit; one thread cannot pass 30 s.
- Footage the client shot and wants restyled: an uploaded-video edit
  if the client is outside the regions above and the person in it has
  released their likeness; otherwise reshoot or use another route.
- Not suited: voice changes or any editing of speech; the page says
  voice editing is not supported.
