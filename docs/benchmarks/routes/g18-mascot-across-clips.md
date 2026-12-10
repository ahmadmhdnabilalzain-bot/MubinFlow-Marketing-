# Mascot that stays the same across clips

Verdict: **Route with a limit**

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

## Cost per piece

- 3 shots of 8 s at 720p: about USD 8.20; sheet USD 0.30; voice USD 0.01. A
  Blender 15 s rig render is about USD 12.
