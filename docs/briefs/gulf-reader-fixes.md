ROLE: WORKER

# Brief: gulf-reader fixes after confirmation (GR2)

Goal: close the gaps the confirmation found in the gulf-reader pack.
Read `docs/assessment/confirmation/gulf-reader.md` and the three
answer files under `docs/assessment/confirmation/answers/` first.

Fix, in `skills/gulf-reader/` (and `skills/arabic-editor/` only for
item 4), each with one eval item in `evals/gulf-reader/`:

1. Verdict for a piece with one or two level 4 findings: say it.
2. The G1 fix for `ما أعجبك` is ambiguous: make it one clear fix.
3. A card the reader wrote or suggested: a different reader reads
   it; say who routes it (the Creative Director) and that no
   self-read is allowed, not even a "closing check" (Q19).
4. Wrong-gender address: the gulf-reader and the arabic-editor
   rate it at different levels. Align both packs on one level and
   say why in one line.
5. A Gulf word used as a plain-error suspect (`خلّ`, G4): mark it
   as a dialect word to test against the reader's countries, not a
   typo.
6. A name in two scripts (G10): check how the name sounds to
   Saudi ears as well as Emirati; a brand descriptor such as
   `للاستشارات` is not a finding by itself.

Done when: each fix is in the pack, each has an eval item, and
`node tools/check-lines.mjs`, `node tools/check-org.mjs` and
`node tools/validate-pack.mjs skills/gulf-reader` (and
`skills/arabic-editor`) pass.

Out of scope: every other file. No new agents, no tool changes.
Arabic you add is unreviewed by a native reader: say so in the
report. British spelling. Lines at most 80 characters.

Branch in your kickoff message; push only there; no pull request.
40 minutes. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr`
with send_message.
