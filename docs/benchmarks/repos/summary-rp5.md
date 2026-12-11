# Summary of unit RP5: two film-production repositories

Read 2026-12-11. No pack or code edited. Nothing installed or run.

- OpenMontageInc/OpenMontage: AGPL-3.0, ideas only. Verdict: adapt.
- mfahsold/montage-ai: PolyForm Noncommercial 1.0.0, ideas only.
  Verdict: skip the tool, adapt two ideas.

Neither licence lets us take code. Both notes describe method in our
own words.

## Top three lessons

1. **A promise of motion is a hard rule.** OpenMontage forbids a quiet
   swap to still images or to another render engine; the owner is told
   and decides. Add this and a six-count slideshow-risk list to the
   Quality Reviewer's film accept rows.
2. **Show the spend and the choice, in a record that keeps history.**
   Every paid call says tool, model, reason and "sample or batch"; a
   changed choice is logged again under the same subject. This fits the
   release pipeline in `automation-and-release-gate.md`.
3. **Draft cheap, hand over a timeline.** montage-ai previews at low
   quality before the full render, and exports the cut as OTIO or EDL so
   a person finishes it. Useful for the Film Editor pack, not for
   generation.

## Not done

- Individual skill files in OpenMontage were not opened beyond the
  agent guide and folder listing, so no claim is made about them.
- Output quality of either tool is unproven; nothing was run.
