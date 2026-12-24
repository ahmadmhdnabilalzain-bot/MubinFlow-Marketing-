# Mascot that stays the same across clips

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Verdict: **No route yet**

Gap code: G18 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool: Higgsfield Seedance 2.5 `omni_reference` with a mascot sheet (6 views)
  as `image_references`; for long or precise scenes a Blender 5.3 rig rendered
  on a RunPod L40S.
- Inputs from the client: the mascot artwork or 3D model, the colours, and the
  voice brief. We never invent the client mascot; a new mascot is a brand
  decision for the owner of the brand.
1. Make a sheet from the client artwork: front, side, back, three expressions,
   on a clean ground.
2. Generate 8 s shots with the sheet in every call and the same one-sentence
description in the prompt.
3. For a shot over 15 s, switch to the Blender rig: the character is the same
every frame.
4. Voice: a designed voice in ElevenLabs (voice design), saved once and
reused; lip movement from Sync Lipsync 3 where the mouth shows.
- Limit: Seedance drifts in colour and proportion after about 15 s and on
  turns; keep shots short and use Blender for hero scenes.

## Evidence

- Seedance 2.5 reference mode accepts up to 30 images per call (Higgsfield
  catalogue, 2026-12-10).
- The catalogue lists Sync Lipsync 3, taking an input video and an input
  audio, so the voice and mouth are separate steps.
- No public sample of a client-style mascot at the needed quality was found.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  https://seed.bytedance.com/en/blog/
  one-take-creation-flexible-referencing-introducing-seedance-2-5
  file:
  https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/
  ljhwZthlaukjlkulzlp/user-upload/4xfa4ms8au6q0.mp4
  Shows: Seedance 2.5 official sample: a 41 s orchestra film made from several
  reference images; Gemini viewed the first 30 s.
  Meets the bar: Partly for people (3.5 of 5). Soprano, flutist and pianist
  stayed consistent with the references; finger warping at 00:16 to 00:17 and
  bowing contact at 00:21 to 00:23. These are people, not a mascot.

Result: No mascot sample was found. Reference consistency is shown for human
characters at 3.5 of 5, which is not the bar for a brand mascot. Closes with
PT14 on a client-style mascot sheet, or a Blender rig, which would need its
own test render.

## Cost per piece

- 3 shots of 8 s at 720p: about USD 8.20; sheet USD 0.30; voice USD 0.01. A
  Blender 15 s rig render is about USD 12.

## Built (BG4, 2026-12-10)

The route is now a playbook: `skills/generation-specialist/playbooks/
mascot-held-across-clips.md`, with evals M1 and M2 in
`evals/generation-specialist/scenarios-bg4.md`. Identity is held by a
six-view model sheet and one of: a Higgsfield Element, a LoRA on RunPod,
or sheet references. Soul ID is built for people, so it is tested on a
mascot, not assumed. A Blender rig covers long or hero scenes. The
verdict stays "No route yet": nothing was generated.

## Proof still needed

- Test PT14: a 6-still mascot sheet and a 30 s film of 3 shots of 8 s,
  720p, Seedance 2.5 with the sheet and the chosen identity route, plus a
  Blender Eevee rig check on one frame; one designed ElevenLabs voice.
- Pass: same shape, colour (by code) and proportions across 3 shots,
  reviewer 4 of 5 or more; voice matches the character.
- Cost: USD 17.46 (launch gate estimate, dated 2026-12-10).
