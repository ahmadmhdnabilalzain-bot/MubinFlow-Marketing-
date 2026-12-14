# The AI production chain: who owns each step

Verified: 2026-12-10

A generated piece is never one tool. It is a chain of steps, each with an
owner and a check. This map shows which steps the Generation Specialist
owns, which belong to another role, and what a person must still do. The
craft of each other step lives in the owning pack; here you brief it and
judge it. Read it before writing the `production-plan`'s generated parts.

## The chain, step by step

Order matters: content, then identity, then audio, then format, then
upscale last [S23]. Each row: the step, who owns it, the AI tool the host
offers, the check, and who confirms.

1. Idea, script, claims: Copywriter and the Creative Director; compliance
   for claims. AI may draft options; the copy-lint check and the Arabic editor's
   reader panel approve the words, the client confirms. Check:
   claims log, sources. Not yours.
2. Stills and anchors: you. GPT Image 2.6, Soul 2.0, Seedream 5.5 per
   [choose the model](../playbooks/choose-the-model.md) [S31]. Check:
   accept rows (brief, truth, faults, fit, delivery) read by the Quality
   Reviewer.
3. B-roll and shots: you. Seedance 2.5 and the rest of the film catalogue
   [S31]. Check: [fault catalogue](fault-catalogue.md); viewer report or a
   person for motion. B-roll is generated only where no true product,
   place or person is needed (`video-production`, `ai-video.md`).
4. Voice-over and dubbing: you for the voice asset (ElevenLabs, the host's
   dubbing for Arabic `ara`) [S31]; the Sound Designer owns the mix. Check:
   transcript diff against the approved script; the attested-usage voice step
   for Arabic (Sound Designer's attested-usage sheet).
5. Lip sync and talking heads: you (Sync Lipsync 3, Intone) after the
   voice is accepted [S31]. Check: mouth against the audio at 3 points; no
   second face moving; mode cut_off or silence, not bounce.
6. Rough cut and assembly: the Film Editor. AI may propose a rough cut or
   find selects in long footage; the editor decides. You deliver clips
   named by shot id, with the accepted still, never a finished cut.
7. Captions and on-screen words: the Film Editor and the Arabic Editor.
   Auto-captions are a first pass; the `arabic-check` package and the reader
   panel (4er) fix and verify the Arabic. Never ask a
   generation model for letters (`video-production`, `captions.md`).
8. Repurposing long form into micro-clips: the Film Editor, with the
   Social Media Manager's hooks (`video-production`, `repurposing.md`:
   3 to 8 clips from 30 minutes). AI picks candidate moments; `viewer-av`
   checks that each clip stands alone and is true to the speaker.
9. Grade, composite, relight: Colourist and Compositor. You supply
   plates and a note of light direction; you do not grade.
10. Sound and music: Sound Designer (ElevenLabs sound effects and music).
11. Format, reframe, upscale: you or the editor; upscale is last
    [S23][S31]. Check: provenance mark still present (step 13).
12. Review and release: Quality Reviewer, then the Creative Director; a
    person releases anything public (SKILL.md, "Acting alone").
13. Provenance and disclosure record: you write the line per piece
    (`compliance`, `ai-generated-content.md`); check C2PA, IPTC
    DigitalSourceType and SynthID survive each step [S39][S40].

## The rule for every row

A named automated check on each AI step: the plan row names the reader
or tool (a pack role, `viewer-frames`, `viewer-av`, `arabic-check`) and
what it looks at. An unnamed "AI-checked" is not a check. If the owner cannot be
named, the step is not in the plan [judgment].

## What the agent cannot do in the chain

It cannot watch motion or listen: it reads sampled frames, a transcript
and loudness, and a viewer report (`tools.md`). It does not cut, grade,
mix or caption finally. It does not speak to a client.

## Worked example: Rimal Roastery, 15-second Reel

One launch film, three shots, Arabic voice-over. Chain as planned: copy
(Copywriter) → three stills (you, reserve USD 9.00) → three clips
(you, 4 s each, Seedance 2.5 at delivery size) → voice (you, 6 s) → cut and
captions (Film Editor; Arabic Editor checks the caption) → mix (Sound
Designer) → review → release by the owner. The plan lists nine rows, one
per step, each with its role and check. The `generation-plan` holds only
rows 2 to 5; the rest are named so a reviewer can see the whole.

## Failure modes

- A generated step with no named owner downstream.
- Treating auto-captions or an AI rough cut as final.
- Upscaling before lip sync, and losing the credential on re-export.
- Passing the cut to the editor with no still, so nothing can be re-made.

## Choosing

Pick who does a step by what it needs:

- A step with a model call: the Generation Specialist, inside the
  signed plan.
- A step with a client asset (a photograph, a mark): supplied by the
  client, logged.
- A step that is a finish (cut-out, relight, colour, sound): the
  named role's pack.
- A step that needs a person to build or release outside the host:
  the chain says so; do not assume it.
- Near alternative: one tool for the whole chain. Wrong; each step has
  its own check.

## Decision rule

Every row has an owner and a check. A row with neither is a gap in the
plan, to be closed before the first paid call.
