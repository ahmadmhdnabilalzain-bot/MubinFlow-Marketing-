# Recipe: Happy Wan

Verified: 2026-12-23

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

The maker's whole guide is `docs/benchmarks/makers/video-happy-wan.md`
and `-road.md`; they win over this recipe.

Each shot is its own call. One call holds several shots only when the
shot list plans quick cuts of about 1.5 s and a kept result shows the
model keeps their order (settled answers). Under that condition only,
use when one pass must carry 20 to 45 s and many shots with one cast
(the owner's reference is Happy Wan [judgment]). Facts: [model
facts](model-facts.md) [S31]; sample shot lists [judgment].

Example details are not defaults.

## Settings

- the endpoint is the task (text, image, reference, edit, extend: no
  `mode` field on fal); `duration` 2 to 45 s (fal default 5);
  `resolution` 1080p for delivery (1080p default); audio on;
  `aspect_ratio` set in the field: the viewed 21:9 clip
  (2016 by 864) shows the field works and the reference shows the prompt
  line does not [judgment].
- 45 s is the ceiling, not a target: a film needs the length its
  beats need, and Happy Wan clips showed 2.6 to 3.3 faults a clip,
  more than other models [judgment]; a long pass has more to lose [judgment].
  Past 45 s, or when one shot fails, use the chain in
  `../playbooks/make-a-full-film.md`.
- References: up to 50 images, 10 videos (45 s in all), 10 audio clips
  (2 to 45 s each). A first frame cannot be mixed with references.
- Cost: the code estimates it per request; no price is written here.

## Prompt structure (the anchor's, and the 45 s mockumentary's)

1. **Title and format line**: title, place and time, number of shots,
   "real time", "hard cuts, no transitions" if wanted. No ratio here:
   it is a plan-block setting in `aspect_ratio`, never prompt words
   (rule N6, `prompt-method.md`).
2. **Scale and design**: sizes in metres; each recurring part written as
   visible features; colours; what a person can see through or behind it.
3. **Camera and impact rules for the whole piece**: how the camera is
   held, what causes each jolt, what each recovery looks for.
4. **Continuity carry**: what travels across cuts (dust, debris, light,
   a prop).
5. **Numbered shots**: each starts with lens, height, angle; then the
   action in cause order; then the camera's reaction; then the cut cue.
   Shots of 80 to 220 words.
6. **Sound**: name it per shot, or one block (see below).

The best viewed sample ran 45 s in 16 shots with time codes and a
20,000-character prompt, in a comic mockumentary: a documentary crew, one
handheld camera, talking-head lines in quotes, physical metaphors for a
disaster, and a hard turn into a commercial; its fault was a flicker in
liquid particles [judgment]. The lesson is the structure, not the length.

## The method at work: a 30 s roastery film, six shots (fictional)

Intent: a viewer feels the last batch of the day is made with care, so that a
buyer who thinks roasted coffee sits for weeks orders from this roaster.
Beats (layer 2): beans go in (cause: she tips the sack), colour turns
(cause: heat), she listens (cause: the crackle), the drum empties,
the room goes quiet. Each beat is one shot; each ends on a cut cue.

Layer 3, shared across shots (the design block):

```
subject:  roaster-woman, fifties, grey braid, indigo apron with strap
          copper drum shoulder-high, dented hopper, brass dial,
          glass sight tube | holds: all of these, every shot
light:    window, left, warm; copper is the only saturated colour
setting:  cream and grey room; burlap sack at right (scale marker)
camera:   handheld, small drift; each jolt has a cause, each
          recovery finds her hands
```

Per shot the spec adds action and cause, lens and height, sound and
end state: shot 1 is low, 35 mm, beans into the hopper, cut on the
last bean; shot 2 is a close 85 mm on the sight tube, ends when the
dial reaches the mark; shots 3 to 6 follow the same fields.

Layer 4 turns the design block into one block read first and the shot
fields into numbered lines of 80 to 220 words, repeating the drum's
features in every shot that shows it (rule 4.7).

Layer 5, the Happy Wan dialect, supplies: `duration` up to 45 s; 1080p; ratio in
`aspect_ratio`, not in words;
audio on; up to 50 image references. Nothing else differs.

Layer 6: a one-shot proof first; check each shot's first and last
frame against the design block; redo one shot, not the sequence.
Changing the product, the room or the length changes the spec only.

## Reference route for a stitched 45 s (read 2026-12-11)

- Fields: `reference_image_urls` (up to 50) and no `start_image_url`;
  1080p; `aspect_ratio` set; `audio` false per
  shot when voice and bed are laid in post [S31].
- Where kept results do not settle the model, one small test of both, never
  delivered (5av, 5at); read which model served each clip.
- The join: open each shot on its accepted still (references
  repeated), chosen free on the storyboard; `video_extend` only when
  a shot must continue a move. One render per shot (4eb).
## Faults seen and fixes

- Flicker in particles (liquid, dust): shorten the shot or reduce the
  particle count in the wording.
- Face morph on a fast head turn: slow the turn; keep it in a wider
  shot; fewer close-ups after fast moves.
- Slight facial drift in close-ups after a cut: reopen on the reference;
  repeat the face line.
- Ratio ignored: set `aspect_ratio`.
- Unnatural octopus or limb motion: avoid many-limbed subjects in a
  long pass.
- More faults a clip than other models (2.6 to 3.3): expect to redo a
  shot; regenerate one shot, not the sequence [judgment].

## Joining clips: `extend-video`

- `extend-video` continues `video_url` and returns only the new piece;
  extra reference films are references only. A first frame cannot join
  reference media, so a clip opened on a start image carries no
  references [S31].
- Beyond 45 s, or when one shot fails, extend from the accepted clip
  rather than stitching from a last frame.
- After each join compare the first and last frame against the
  accepted still and repeat the cast's references; identity falls away
  past about 30 s [judgment]. Whether extend keeps a face is unproven:
  test two shots at delivery settings first (4db).

## Choosing

Pick the route by length and cast:

- Quick cuts of about 1.5 s that a kept result shows stay in order, up
  to 45 s in one call: Happy Wan. Otherwise one call a shot.
- A stitched 45 s from separate clips: the reference route, with the
  first and last frame of each clip as the joint.
- Joining clips already made: `video_extend`, one join at a time.
- Under 15 s, one shot without an end frame: choose from kept
  results; Muse Video 2.0 only where a person's realism is not in question.
- Near alternative: several short clips cut together. Right when the
  cast must be sharp in every shot; one long pass drifts more.

## Decision rule

If one face must stay identical for 30 s or more, test the first
and last 10 frames of a pass before the rest is paid.
