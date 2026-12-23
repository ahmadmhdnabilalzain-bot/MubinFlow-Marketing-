ROLE: WORKER

# FIX-GEN-PRICE: no other generators, no prices in the packs

## Goal and done when

Audit check 4 (contradictions) reaches 0 on every service. Its 426
distinct items are packs against owner rules:
- 328: packs teach generators other than the allowed ones. R3 of
  `pool-fixes-rulings.md`: pictures Nano Banana 3 through fal only
  (4ud); video Muse Video 2.0 and Happy Wan only (4pa), held now;
  Gemini Flash only watches video. Remove teaching and model-choice
  playbooks for Higgsfield, Kling, Seedance, Runway, FLUX, SD,
  Midjourney, Firefly, Hunyuan, LTX, Grok, Soul. Where a passage
  teaches a craft point that holds for any model (framing, motion,
  prompt structure), keep the point and name only the allowed models.
- 98: AED figures in `skills/costing-analyst/`. R2: pricing is parked
  (4qq, 4qy); remove every AED figure, fee, quote, price sheet, x5 or
  x20 and worked fee case; no VAT (4ru). Keep cost-of-making method
  (provider unit prices in USD from the price table) only where R2
  allows; say what you kept and why.
- A pack that is wholly about a removed generator (e.g.
  `skills/higgsfield/`) is deleted with every reference to it (roster,
  evals, indexes regenerate). List in the report any
  `org/knowledge-map.json` row that pointed at a deleted pack: do NOT
  edit the map (FIX-MAP owns it); the lead removes the row at merge.
- Also fix every check 3 item that falls inside these folders.

## Scope

In: `skills/higgsfield`, `skills/media-generation`,
`skills/costing-analyst`, `skills/motion-design`,
`skills/quality-reviewer`, `skills/film-producer`,
`skills/film-editor`, `skills/operations-manager`,
`skills/graphic-designer`, `skills/taste`, their evals, references
to a deleted pack elsewhere. Out: the map, the door, tools/lib except
a test you add, other packs, `owner-terms.md` files (generated).

## Common to every pool fix unit

- The measure is `node tools/pool.mjs audit --full` (W-PAUDIT, merged):
  run it first; item lists land in `lab/private/pool-audit/`
  (git-ignored; weakness lists never go into pushed files). Run
  `node tools/build-pool.mjs` twice before auditing.
- Owner rules (LEDGER 4ut): "every service is then in terms of the pool
  audited fully for no conflicts and in the best way possible"; every
  finding is fixed, not listed. 4tx: common knowledge is copied into
  every service that needs it. Order of authority:
  `docs/briefs/pool-fixes-rulings.md` R0 (the owner ledger wins).
- Never hand-edit generated files (`skills/*/owner-terms.md`,
  `knowledge-index/`, `org/knowledge-pool.json`, the rules register,
  `docs/ledger/rules-in-force.md`): regenerate them.
- Copy and follow `docs/briefs/attachments/lean-rules.md`. Lines at most 80
  characters, files under about 300 lines, functions under about 30,
  British spelling, public repository, UAE only (4fq), no compliance
  or certification claim.
- Done needs a live proof the same day (4kg): the audit run before and
  after, the count lines only, filed in `docs/verification/<unit>.txt`.
- Checks before push: `node tools/check-lines.mjs`; the pool, door,
  audit and ledger tests (`node --test tools/*pool*.test.mjs
  tools/*door*.test.mjs tools/ledger-*.test.mjs`) plus every test of a
  file you touched. Allowed failure only: `ledger-map` "no record" for
  4u* entries (another unit adds them).
- Branch `claude/<unit>` from the lead commit named in your prompt;
  push only there; no pull request. Report: commit id, before and
  after counts, what you changed and why, test totals.
