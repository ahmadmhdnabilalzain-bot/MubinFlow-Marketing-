# Recipe: Happy Wan and Happy Wan Prime

Verified: 2026-12-10

Use when one pass must carry 20 to 45 s and many shots with one cast
(the owner's reference is Happy Wan [S88]). Facts:
`docs/benchmarks/higgsfield/video-wan-and-happy.md` [S92]; samples with
shot lists: `docs/benchmarks/higgsfield/samples-happy-wan.md` [S89].

Example details are not defaults.

## Settings

- `mode` `generate` (also `video_edit`, `video_extend`); `duration` 2 to
  45 s; `resolution` 1080p for delivery (720p default; no 480p test);
  audio on; `aspect_ratio` set in the field: the viewed 21:9 clip
  (2016 by 864) shows the field works and the reference shows the prompt
  line does not [S88][S89].
- 45 s is the ceiling, not a target: a film needs the length its
  beats need, and Happy Wan clips showed 2.6 to 3.3 faults a clip,
  more than other models [S89]; a long pass has more to lose [judgment].
  Past 40 s, or when one shot fails, use the chain in
  `../playbooks/make-a-full-film.md`.
- References: up to 50 images, 10 videos (45 s in all), 10 audio clips
  (2 to 45 s each). A first frame cannot be mixed with references.
- Price: from USD 0.050 a second is the 480p row; the maker lists
  0.20 at 1080p (a 45 s clip USD 9.00). Quote first. See
  `../../higgsfield/pricing-and-estimates.md` for the credit rows.
  Four free 1080p generations on every plan (public pricing page) [S91].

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
liquid particles [S89]. The lesson is the structure, not the length.

## The method at work: a 30 s roastery film, six shots (fictional)

Intent: a viewer feels the last batch of the day is made with care.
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

Layer 5, the Happy Wan dialect, supplies: `mode` `generate`;
`duration` up to 45 s; 1080p; ratio in `aspect_ratio`, not in words;
audio on; up to 50 image references. Nothing else differs.

Layer 6: a one-shot proof first; check each shot's first and last
frame against the design block; redo one shot, not the sequence.
Changing the product, the room or the length changes the spec only.

## Reference route for a stitched 45 s (read 2026-12-11)

- Fields: `mode` `generate`, `image_references` (up to 50) and no
  `start_image`; 1080p; `aspect_ratio` set; `generate_audio` false
  per shot when voice and bed are laid in post (happy-wan-api.md).
- Prime is unproven: use standard, the dated route, and read
  `served_model` on the delivery render. No paid side-by-side test
  (4eb); Prime is used only once a dated source shows it is better.
- The join: open each shot on its accepted still (references
  repeated), chosen free on the storyboard; `video_extend` only when
  a shot must continue a move. One render per shot (4eb).
- Quote: maker USD 0.05 to 0.28 a second (45 s at 1080p USD 9.00,
  Prime 12.60); on Higgsfield 33.75 credits per 5 s, about 304 for
  45 s (`../../higgsfield/pricing-and-estimates.md`).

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
  shot; regenerate one shot, not the sequence [S89].

## Prime

Prime is unproven. The Higgsfield pages do not say how it differs, and
the connector shows the same schema for both ids (happy-wan-api.md,
2026-12-11). On the maker's page Prime has the same abilities, and
under load a Prime task may run on the standard model and be billed at
the standard price; the reply's `served_model` says which ran
(`makers/video-alibaba.md`, 2026-12-11; re-read before quoting, and
whether Higgsfield passes `served_model` through is not found). So:
read `served_model` on every Prime clip before judging it, never
credit a Prime result to Prime without it, and run a one-shot test on
each tier; keep the cheaper if the shot passes [judgment].

## Joining clips: `video_extend`

- `mode` `video_extend` continues the first reference video; any other
  video references are references only. A first frame cannot join
  reference media, so a clip opened on a start image carries no
  references (happy-wan-api.md, 2026-12-11).
- Beyond 45 s, or when one shot fails, extend from the accepted clip
  rather than stitching from a last frame; Seedance 2.5 has its own
  `video_extension`, backward or forward (`video-seedance.md`).
- After each join compare the first and last frame against the
  accepted still and repeat the cast's references; identity falls away
  past about 30 s [judgment]. Whether extend keeps a face is unproven:
  test two shots at delivery settings first (4db).

## Choosing

Pick the route by length and cast:

- 20 to 45 s in one pass, many shots, one cast: Happy Wan, with its
  settings and the six-shot method.
- A stitched 45 s from separate clips: the reference route, with the
  first and last frame of each clip as the joint.
- Joining clips already made: `video_extend`, one join at a time.
- Under 15 s, one shot: Seedance; Happy Wan costs more for no gain.
- Near alternative: several short clips cut together. Right when the
  cast must be sharp in every shot; one long pass drifts more.

## Decision rule

If one face must stay identical for 30 s or more, test the first
and last 10 frames of a pass before the rest is paid.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
