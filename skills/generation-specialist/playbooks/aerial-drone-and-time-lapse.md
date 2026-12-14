# Playbook: aerial, drone and time-lapse looks

Verified: 2026-12-10

## Trigger

A shot wants a view from above: a drone push over a skyline, a rise, a
pull-back from a facade, or a time-lapse of sky and light. Gap G16;
route file `docs/benchmarks/routes/g16-*.md`. Built on
[product and place fidelity](product-and-place-fidelity.md),
[film from a still](film-from-a-still.md) and
[make a full film](make-a-full-film.md).

## Inputs

For a named tower or district: three or more plates from the client or
a licence we hold (aerial or street level, one hour, one direction),
with the licence row. Real drone footage the client owns always replaces
a generated shot. No plate for a named place: the shot waits
([stall plan](stall-plan-no-photographs.md)).

## Choosing

By source, in this order: the client's own drone footage; licensed
footage; a generated shot from a still made from the client's plates; a
generated shot of an invented place the line does not name.
- Time-lapse by speed-up (8 to 20 times, frame blending off): a sky or
  light change on a static camera.
- No plate for a named place: the shot waits (see [stall
  plan](stall-plan-no-photographs.md)).
Near alternative: a generated skyline from words; never for a named
tower, where a wrong landmark is a false picture of a real place.

## Steps

1. Choose the source of the shot, in this order: the client's own drone
   footage; licensed footage (route `a2-*.md` in `docs/benchmarks/routes`);
   a generated shot from a still made from the client's plates; a
   generated shot of an invented place that the line does not name.
   Done when the shot row names its source.
2. For a generated skyline, make the start still from the plates, not
   from words: the plates as references, the landmark list in the
   prompt (the tower, its neighbours, the water or road line), the hour
   and sun direction of the plates. Done when the landmarks in the still
   match the plates one by one.
3. Prompt the camera in plain terms: "aerial view, slow drone push-in,
   rising, steady horizon", "pull-back from the facade, ascending".
   One camera move a shot, 8 seconds at most, at delivery size. Name the
   hour and say what stays fixed (towers, horizon).
4. Time-lapse by the speed-up method: make a normal static-camera clip
   (clouds and light moving, nothing else), then speed it 8 to 20 times
   in the edit with frame blending off, and trim to the best seconds.
   Light change is done in grade: hold a ramp from the plate's hour to
   dusk. Done when the speed and the hold are in the edit list.
5. Check each shot against the plates: horizon level, each landmark in
   place and in the right order, building count, no bending of straight
   edges or melting of glass, no ghost cars or people in streets. A
   warped frame is discarded, not patched.
6. Label generated frames "generated" as the proof plan sets. A
   generated skyline is never offered as the real one; say so in the
   hand-off line.
7. Hand the editor the shot, its speed, and the plate ids.

## Decision points

- The client wants the real skyline moving from a point they have no
  plate for: no. Ask for the plate or use licensed footage.
- The facade pull-back: start from a still of the facade from the
  client's pictures so signage and balconies are true; Arabic signage
  is composited ([Arabic text test](arabic-text-model-test.md)).
- A second model for a hard move: choose by
  [choose the model](choose-the-model.md); the start still is the
  anchor for both.
- A rise over natural ground is the shown strength; a dense city is not
  shown. Test the city on the first shot before planning more.

## Output

Source rows per shot, plate ids, the start stills, speed notes for any
time-lapse, drift rows and the label rows.

## Failure modes

- Describing the skyline in words and calling it a place.
- A time-lapse asked of the model instead of made in the edit.
- A horizon that tilts or a tower that grows between frames.
- No licence row for a plate.

## Effort

An hour to prepare plates and stills; ten minutes a shot to check.
Proof PT16 is the first test.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
