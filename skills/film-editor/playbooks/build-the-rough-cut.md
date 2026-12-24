# Playbook: build the rough cut

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

The assets are in and logged ([take in the
assets](take-in-the-assets.md)); takes are chosen. The result is a
`rough-cut` for the Creative Director to sign, which locks the picture.

## Inputs

The `production-plan` and `generation-plan`; the intake note; the voice
and music assets and their tables; the `copy-deliverable`; the five
leaders' notes from the brief; the template
[rough-cut](../templates/rough-cut.md).

## Steps

1. Write the story in one sentence: who wants what, what stands in the
   way, what changes. Done when it has a subject and a verb and no "and
   also". Put it at the top of `structure`.
2. Assembly: lay each chosen take at its window in the plan's order, no
   trims beyond the window. Done when every beat has a shot and the film
   is the planned length plus 10 to 20 per cent.
3. Write the first two seconds (see
   [structure](../frameworks/short-film-structure.md)): the first shot,
   its in, the first word if any. Look at frame 0 and 24 as covers.
   Done when the frame table of the hook is written.
4. Lay the voice, if any, on its own track; place picture to the phrase
   table ([cut to voice and music](cut-to-voice-and-music.md)). Done when
   each phrase lands on its shot.
5. Trim to rhythm: set each shot's in and out, vary the length by 30
   per cent or more around the ASL ([pace](../frameworks/pace-by-platform.md)).
   Done when the length is within 12 frames of the plan's and no stretch
   without change exceeds the limit for the length.
6. Set the joins by the [cuts and joins](../frameworks/cuts-and-joins.md)
   rules; the join at every pair is named in the row's `why`.
7. Time the words ([words and captions](words-and-captions.md)).
8. Run the sound-off test ([sound off](../frameworks/sound-off.md)).
9. Draft: `edit_render` mode `draft` and `stills` at every join, the hook
   and the end [S19]. Look at each join frame by frame. Done when the log
   has one line per join.
10. Fill the template: the `shots` rows, `structure`, `lengthSeconds`,
    `rhythm`, `timelineRef`, `draftRef`, `openIssues`. Done when each
    field is filled or says "Not applicable:" and why.
11. Run the [rough-cut check](../checklists/rough-cut-check.md).
12. Submit to the Creative Director. The signature is the lock.

## Decision points

- Over length by more than 12 frames: cut the weakest shot, not a
  few frames from each; a shot dropped is better than all shots thinned.
- A beat has no usable shot: use a still held 24 to 36 frames with a
  push, and say so; or ask for the shot, naming the fault.
- Open issues that touch picture are fixed before submission; those
  that do not (a title's wording) stay in `openIssues`.

## Quality gate

Check passes; the story reads from the shots and words alone; every
join has a note; every fault handled has a note.

## Output

A `rough-cut` in review. After sign-off: the lock, the review copy and
the frame list for the three passes.

## Failure modes

- Cutting to the music before the voice: the voice is the film.
- No notes on what was hidden: the reviewer then rejects what they find.
- A hook added at the end and not tested as a cover.
- Missing `draftRef`: a rough cut without its draft is not reviewable.

## Effort

Two hours for a 22-second film of six shots.

## Choosing

- **Drop the weakest shot** fits a cut over length by 12 frames or more;
  thinning every shot by a few frames is the near alternative and is
  rejected: all shots become rushed and the grid moves.
- **A held still with a push (24 to 36 frames)** fits a beat with no
  usable shot and a calm film; it does not fit an action beat, where the
  shot is asked for again, naming its fault.
- **Fix before submission** fits an open issue that touches picture;
  **leave in `openIssues`** fits wording that a later pass can change.
- **Build in the suite** fits a film of up to about 16 shots with a
  plain join; a finishing engine or a person's NLE fits a film that
  needs layers, retimes with ramps or colour work (see
  [nle seats](../frameworks/nle-seats-and-routes.md)).
- **A client's view of a draft** is the `account-manager`'s to show,
  never yours; their change is then a new version.
