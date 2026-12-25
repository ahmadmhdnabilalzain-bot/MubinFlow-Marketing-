# Coverage: generation-specialist against its senior bar

Bar: `docs/assessment/bars/generation-specialist.md`, 24 bullets, in its
order. Status key: Matches, Partial, Missing, Route (Untested is the
rating's word for a bullet with no measured record). "Before" is the pack
as it stood at the start of unit BB26; "after" is this branch. Paths are
under `skills/generation-specialist/` unless stated. New eval items are in
`evals/generation-specialist/` as B1 to B8 (`scenarios-bar.md`,
`rubric-bar.md`) and QB1 to QB15 (`questions-bar.md`).

## Model, shot and prompt craft

1. **Model routing by job**
   - Before: Matches (rating) but the route held no Midjourney, Runway or
     Firefly. `playbooks/choose-the-model.md`, `frameworks/model-families.md`.
   - After: Matches. Adds `frameworks/model-facts.md` (dated table, the
     host's purpose lines) and `frameworks/tools-outside-the-route.md`.
     Evals: B4, QB1, QB3, QB11.
2. **Shot design that cannot fail**: Matches. `playbooks/design-a-shot.md`.
3. **Picture prompting as a spec**: Matches.
   `playbooks/picture-prompt.md`.
4. **Film from a still, references and words**: Matches.
   `playbooks/film-from-a-still.md`. After: Kling 4.0, Veo 3.1 and Gemini
   Omni fields are in `frameworks/model-facts.md`; their prompt guides stay
   unread [unverified].
5. **References and character consistency**: Matches.
   `playbooks/references-and-consistency.md`.
6. **Edit, extend and repair**: Matches. `playbooks/after-a-refusal.md`.

## AI-accelerated production and pipelines

7. **AI-accelerated production**
   - Before: Partial (no chain, no owners).
   - After: Matches. `frameworks/ai-production-chain.md`: 13 steps, owner,
     tool and human check each; films, captions and repurposing named to the
     Film Editor and Arabic Editor. Evals: B1, QB4, QB5.
8. **AI voice, dubbing and lip-sync**: Matches.
   `playbooks/speech-to-camera.md`; the dubbing and lip-sync tools are in
   `frameworks/model-facts.md`.
9. **Composite-or-generate decisions**: Matches.
   `playbooks/composite-or-generate.md`.
10. **Arabic text and lettering limits**: Matches.
    `playbooks/arabic-text-model-test.md`. Blocker: no model has been run
    through the test (no keys).
11. **Variation at scale and localisation**
    - Before: Partial.
    - After: Matches. `playbooks/batch-variants-and-localisation.md`:
      matrix on two axes, count from the reserve, naming, resizes, Arabic
      and English as separate assets, sampling, hand-off table. Evals: B2,
      QB6, QB7.
12. **Automation and agent workflows**
    - Before: Partial.
    - After: Matches as a specification. `frameworks/automation-and-
      release-gate.md`: what may be automated, plan to release pipeline,
      idempotency, webhook rules, the gate. No pipeline is built or run
      (outside blocker: a person builds n8n or scripts in the client's
      account). Evals: B3, QB8, QB9.
13. **Open and 3D pipelines**
    - Before: Missing.
    - After: Partial by design. `frameworks/tools-outside-the-route.md`
      (ComfyUI spec route; Midjourney, Runway, Firefly not read, so not
      stated; Blender pointer). Blocker: Midjourney, Runway and Firefly
      pages refused reading; Blender part 2 not credited; no GPU or
      ComfyUI account. Evals: B4, QB10, QB11.

## Quality, rights and provenance

14. **QC of AI output**: Matches. `frameworks/fault-catalogue.md`,
    `frameworks/accept-rows.md`.
15. **Hybrid finishing with real footage**
    - Before: Partial.
    - After: Matches as brief-and-judge. `playbooks/match-generated-to-
      live.md` (rate, key side, no baked look, grain, sound, placement);
      the cut, grade, composite and mix stay with the Film Editor,
      Colour grading, Compositing and Sound design. Evals: B5, QB12.
16. **People, likeness and voice consent**: Matches.
    `playbooks/people-and-consent.md`.
17. **UAE rules on AI people, landmarks and property**: Matches.
    `uae.md`; compliance pack. The UAE label rule stays unresolved.
18. **Provenance and platform AI labels**: Matches. The C2PA site was
    read to the index only (S39, S40); platform label pages for Meta and
    TikTok did not load, so the pack's platform lines stay as `compliance`
    states them.
19. **Licensing, ownership and data terms**: Matches. `tools.md`.

## Cost, operations and clients

20. **Cost control**: Matches. `playbooks/settings-and-cost.md`.
21. **Queues, limits and refusals**
    - Before: Partial (assumed photographs exist).
    - After: Matches. `playbooks/stall-plan-no-photographs.md` (gap list,
      one ask, work meanwhile, five-rung ladder, never invent). Evals: B6,
      QB13.
22. **First-attempt measurement and tool upkeep**
    - Before: Untested (no record exists).
    - After: Matches as a method; still untested in practice.
      `playbooks/audit-first-attempt.md` step 7 and the "before there is a
      record" section; `frameworks/model-facts.md` with its monthly
      re-read. Blocker: no assets judged; no rate can be stated. Evals:
      B7, QB2, QB14.
23. **Plan hand-off to the reviewer**: Matches. `SKILL.md`,
    `templates/generation-plan.md`.
24. **Client-in-the-room handling**
    - Before: Route (no script).
    - After: Route, closed. `playbooks/client-in-the-room.md`: the note
      for the Account Manager or Creative Director, with phrases and
      the three lines that do not move. The agent cannot attend or answer
      live. Evals: B8, QB15.

## Counts

- Before: Matches 16 (one rated Exceeds), Partial 5, Missing 1,
  Untested 1, Route 1 (24).
- After: Matches 22 (the Untested one is a method now), Partial 1 (13),
  Route 1 (24, closed with a script), Missing 0.

## Settled or noted

- No settled fault for this unit. One conflict found: the pack's table
  sends product angles and edits to Nano Banana 2.1, but the host's
  purpose line now limits it; see `frameworks/model-facts.md`.
