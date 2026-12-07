# The eight new packs, examined and corrected

ROLE: WORKER

Eight parts, one worker each; your kickoff message names your pack
and branch (`claude/exam-<pack id>`). Time limit 120 minutes.
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Packs: `generation-specialist`, `film-editor`, `colourist`,
`sound-designer`, `compositor`, `quality-reviewer`,
`trend-analyst`, `community-manager`.

Read first: `docs/standards/knowledge-pack.md` and
`docs/standards/quality-bar.md`; `docs/briefs/`
`p-roster-eight-agents.md` (what your pack's agent does, reads
and makes); your pack whole (`skills/<pack id>/`,
`evals/<pack id>/`).

## Goal

Your pack is at the level of a senior practitioner at one of the
five best companies of its craft in the world, proved by an exam
you did not write the answers to, and corrected where it is not.

## Decisions already made

1. **You did not write this pack**, and you judge it as a
   stranger would. Three tests, in this order.
   - *The exam.* Take each eval scenario of the pack as the agent
     would: with only the pack's files open, write the answer,
     then mark it against the scenario's rubric. Where the pack
     did not carry you to a passing answer, that is a fault of the
     pack. Then write five harder scenarios of your own from real
     practice of the craft (a client's hard case, a trap, a
     conflict between two rules) and do the same.
   - *The sources.* Open a sample of at least twelve of the pack's
     stated sources (a tool's own documentation, a platform's own
     page, a standard). A claim its source does not support, a
     figure with no source, or a page that no longer says it, is a
     fault. Model and tool behaviour is checked against the
     provider's own page read today; where a page cannot be
     reached, the claim is marked "not confirmed" in the pack.
   - *The bar.* For each playbook: would a head of this craft at
     a leading studio or agency hand it to a senior hire without
     changes? Name what is generic, what is missing, and what a
     practitioner would laugh at.
2. **You then correct the pack yourself**, in its files and evals
   only: every fault fixed, the five new scenarios added to the
   evals with rubrics, nothing padded. A pack file stays within
   the standard's size and line rules. The document shapes, the
   roster and other packs do not change: where the pack's template
   and a shape disagree, the shape stands; say so in the report.
3. **The verdict is not a score.** The report says: passed the
   exam after correction or not, with the scenarios that still
   fail; the faults found by kind and count; what remains "not
   confirmed"; and what only real work with the tool or a
   practitioner's eye could prove.
4. **Checks**: `node tools/validate-pack.mjs skills/<pack id>`,
   the line check and the full check pass.
5. Notes on weaknesses go in your report to the lead, never in a
   pushed file or a commit message.

## Out of scope

Other packs; code; `HANDOVER.md`, `LEDGER.md`.
