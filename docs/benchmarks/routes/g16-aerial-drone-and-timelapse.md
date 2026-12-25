# Aerial, drone and time-lapse

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Verdict: **Route with a limit**

Gap code: G16 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool: Higgsfield Seedance 2.5 (t2v or omni_reference with a start image),
  9:16 or 16:9, 8 s, 720p; Veo 3.1 as a second model (8 s clips; Google lists
  720p, 1080p and 4K).
- Inputs from the client: for a real tower or district, 3 or more photographs
  from the air or from street level; otherwise none.
1. Prompt the camera in plain terms: "aerial view, drone push-in, rising,
   steady horizon". For time-lapse, "static camera, time-lapse, clouds and
   light moving".
2. Start from a still of the skyline made from the client photographs (Nano
Banana), so buildings are true.
3. Check the horizon and the buildings against the photographs; discard warped
frames.
4. A time-lapse is also made by speeding a normal clip 8 to 20 times in the
edit; this is the most reliable way.
- Limit: a generated skyline is not a map of the real one. For a named tower
  the client photographs lead; real drone footage replaces it where the client
  holds it.

## Evidence

- Google Vertex AI Veo prompt guide:
  https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/
  (the file `video-gen-prompt-guide` in that folder)
  It names camera terms: aerial view, tracking drone view, POV shot, dolly,
crane.
- Gemini API Veo page: 8-second videos at 720p, 1080p or 4K with native audio.
  https://ai.google.dev/gemini-api/docs/veo
- No official time-lapse recipe was found; the speed-up edit is our own
  method.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/media/
  veo__controls__camera-controls__move-up.mp4
  Shows: Google DeepMind Veo page, camera control "move up": a smooth rising
  overhead move over a wildflower field.
  Meets the bar: Partly (3 of 5). Smooth rise, no limb warping; shimmer and
  foliage morphing from 00:03 to 00:07. A rising move is shown; a city skyline
  is not.
- Link:
  https://storage.googleapis.com/gdm-deepmind-com-prod-public/media/media/
  veo__controls__camera-controls__move-back.mp4
  Shows: Same page, "move back": ascending pull-back, top-down.
  Meets the bar: Partly (3 of 5). Same shimmer in the sunflower canopy.

Result: No official skyline push or sunset time-lapse sample was found. A rise
over natural ground is shown at 3 of 5. Time-lapse stays our speed-up edit of
a normal clip, which is unproven here. Closes with PT16.

## Cost per piece

- Seedance 2.5 8 s at 720p: about USD 2.74 a clip; 3 clips with one retry
  each: about USD 16.50 (PT16 estimate USD 16.46).

## Built (BG4, 2026-12-10)

The route is now a playbook: `skills/generation-specialist/playbooks/
aerial-drone-and-time-lapse.md`, with evals A1 and A2 in
`evals/generation-specialist/scenarios-bg4.md`. Source order: client
drone footage, licensed footage, a generated shot from a still made of
the client plates, an invented place not named. Time-lapse is a normal
static clip sped 8 to 20 times in the edit. The verdict stays "Route
with a limit": nothing was generated.

## Proof still needed

- Test PT16: 3 clips of 8 s, 9:16, 720p, Seedance 2.5 (Veo 3.1 as the
  second model on a failed move): a drone push over a skyline made from
  stand-in plates, a sunset time-lapse made by speed-up of a static clip,
  a pull-back from a facade.
- Pass: 2 of 3 pass the reviewer; horizon steady; no warped buildings.
- Cost: USD 16.46 (launch gate estimate, dated 2026-12-10).
