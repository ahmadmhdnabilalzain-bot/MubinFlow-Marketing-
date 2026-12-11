# Recipe: Happy Wan and Happy Wan Prime

Verified: 2026-12-10

Use when one pass must carry 20 to 45 s and many shots with one cast
(the owner's reference is Happy Wan [S88]). Facts:
`docs/benchmarks/higgsfield/video-wan-and-happy.md` [S92]; samples with
shot lists: `docs/benchmarks/higgsfield/samples-happy-wan.md` [S89].

## Settings

- `mode` `generate` (also `video_edit`, `video_extend`); `duration` 2 to
  45 s; `resolution` 1080p for delivery (720p default, 480p test);
  audio on; `aspect_ratio` set in the field: the viewed 21:9 clip
  (2016 by 864) shows the field works and the reference shows the prompt
  line does not [S88][S89].
- References: up to 50 images, 10 videos (45 s in all), 10 audio clips
  (2 to 45 s each). A first frame cannot be mixed with references.
- Price: API from USD 0.050 a second; four free 1080p generations on
  every plan (public pricing page) [S91].

## Prompt structure (the anchor's, and the 45 s mockumentary's)

1. **Title and format line**: title, place and time, ratio, number of
   shots, "real time", "hard cuts, no transitions" if wanted.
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

## Filled example: 30 s roastery film, six shots (fictional client)

> THE LAST BATCH. INT. A SMALL ROASTERY AT DUSK. 16:9. Six shots, real
> time, hard cuts, natural speed.
> DESIGN. The roaster is a copper drum, shoulder-high, with a dented
> hopper, a brass dial and a glass sight tube. The roaster-woman is in
> her fifties, grey braid, indigo apron with a leather strap. Warm
> window light from the left; copper is the only saturated colour; the
> room is cream and grey. A burlap sack leans on the wall at the right.
> CAMERA. Handheld, small irregular drift, every move has a cause: her
> step, a falling bean, the drum's turn. Each recovery finds her hands.
> SHOT 1. Low, 35 mm, beside the sack: she tips beans into the hopper;
> they rattle; dust lifts in the window light. Cut on the last bean.
> SHOT 2. Close, 85 mm, on the sight tube: beans tumble, colour darkens
> from green to brown. Cut when the dial reaches the mark.
> ... shots 3 to 6 continue the same way, each ending on a cut cue and
> each repeating the drum's features.
> SOUND. Shot 1 beans on metal; 2 the drum's roll and a crackle; 3 her
> low humming; 6 the room goes quiet, one breath, the cooling tick. No
> music, no captions, no words on screen.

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

The pages do not say how Prime differs. Treat it as the higher tier,
prove one shot on each, and keep the cheaper if the shot passes
[judgment].
