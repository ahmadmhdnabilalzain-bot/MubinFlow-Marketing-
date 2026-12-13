# Skill matrix: the creative director (rows CD10 to CD18)

Second half of the matrix. Rows CD01 to CD09, the field meanings, the
tools, the audit note and the summary of state are in
`skill-matrix-creative-director.md`; the fields and the meaning of
`built` are the same here. Nothing here says a person checked
anything; a second reader is an automated reader (`LEDGER.md` 4er).

### CD10. Claims and rights in creative

- Mastery: no claim, offer, face, music or image goes to a client
  without the evidence or licence on file.
- Proof task: run a draft with planted claims and a lapsed licence
  through the gates.
- Measured by: preflight and rights gate tests.
- Pass line: every planted fault is held with its place; a clean draft
  passes; zero claims cleared without evidence. Reference: ASA CAP
  Code and the UAE advertising rules the pack cites, as written.
- State: built
- Backed by: packages/engine/src/marketing/preflight-claims.ts,
  packages/engine/src/marketing/rights-gate.ts,
  packages/engine/tests/marketing/preflight.test.ts,
  packages/engine/tests/marketing/rights-gate.test.ts,
  skills/creative-director/playbooks/rights-clearance.md
- Taught in: the rights log in `playbooks/rights-clearance.md`; refused
  tactics in `frameworks/ad-rejections.md`; sign-off checks in
  `checklists/signoff-review.md`.
- Gap: None for the gates (preflight and rights-gate tests pass). They hold
  work; they do not say it is lawful.

### CD11. Brand guidelines

- Mastery: a guide a blind model can use: voice, image, type, colour and
  misuse, with the reason for each rule.
- Proof task: write the rimal guidelines and give them to a blind
  model with three tasks.
- Measured by: the blind guide task's result; the brand-kit guide
  page.
- Pass line: the blind guide task completes 3 of 3 tasks correctly on the
  first attempt using the guide alone. Reference: the public brand
  guidelines of a national identity, read for structure only.
- State: partly built
- Backed by: skills/creative-director/playbooks/brand-guidelines.md,
  skills/creative-director/examples/rimal-brand-guidelines.md,
  skills/creative-director/templates/brand-guidelines.md,
  packages/brand-kit/src/guide.ts, packages/stranger-test/src/guide-run.ts
- Taught in: anatomy and the need-versus-theatre test in
  `playbooks/brand-guidelines.md`; voice in
  `playbooks/brand-voice-messaging.md`; naming and structure in
  `frameworks/brand-architecture-naming.md`; upkeep in
  `playbooks/consistency-governance.md`; the filled case in
  `examples/rimal-brand-guidelines.md`.
- Gap: The blind guide task exists and measures placements; it runs on
  recorded answers until the key (4eg). Size S.

### CD12. Testing and learning

- Mastery: tests creative before and after launch, reads the result
  honestly and states what it does not show.
- Proof task: design a two-cell test for a social ad and read a result
  with a planted false lift.
- Measured by: the measurement pack's test checks and a second reader.
- Pass line: the false lift is called not proven; the sample and
  duration are stated before the result. Reference: the Meta and
  Google published lift-test methods, technique only.
- State: partly built
- Backed by: skills/creative-director/playbooks/creative-testing.md,
  skills/creative-director/frameworks/pre-testing.md,
  packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts
- Taught in: cells, sample and reading a result in
  `playbooks/creative-testing.md`; before launch in
  `frameworks/pre-testing.md`; brand against sales in
  `frameworks/long-and-short.md`.
- Gap: Was not built. Sample size, weeks and the verdict now exist (60 admath
  tests pass). Run here: baseline 2 percent, lift 25 percent needs 13,807 a
  group, 2 weeks at 20,000 a week; 100 of 5,000 against 112 of 5,000 gives p
  0.40, 'no clear winner yet'; 8 of 400 against 12 of 400 is refused. Missing:
  creative test design (cells, brand lift setup) as code. Size M.

### CD13. Category and rival creative audit

- Mastery: Reads what rivals run, in which formats and with what claim, and
  finds the open ground before routes are drawn.
- Proof task: Audit five rivals of a fixture client and name the open ground.
- Measured by: web reader pages and the pack's reference sheet.
- Pass line: Every claim about a rival cites its page and date; the open
  ground is stated in one line.
- State: partly built
- Backed by: packages/web-read/src,
  skills/creative-director/frameworks/reference-analysis.md
- Taught in: reading a reference or a rival in
  `frameworks/reference-analysis.md`; the strategy's brand direction in
  `playbooks/strategy-brand-review.md`.
- Gap: Public pages can be read; no ad library reader (a connection) and no
  rival scoring code. Size M.

### CD14. Talent, influencers and permits

- Mastery: Briefs, casts and clears talent and creators, with the UAE
  advertiser permit, paid labels and usage terms on file.
- Proof task: Run a creator brief with no permit and an unlabelled paid post.
- Measured by: engine preflight endorsement gate and rights gate.
- Pass line: Both faults are held; usage term and fee are on file; no
  signature is made for the client.
- State: partly built
- Backed by: packages/engine/src/marketing/preflight-endorsement.ts,
  packages/engine/src/marketing/rights-gate.ts,
  skills/creative-director/frameworks/freelancers-studios-talent.md
- Taught in: vendors, studios and talent terms in
  `frameworks/freelancers-studios-talent.md` and
  `checklists/vendor-and-craft-checks.md`; creators in
  `playbooks/brief-a-creator.md`; rights in `playbooks/rights-clearance.md`.
- Gap: The gates read the post and the licence record; no check of a creator's
  permit against a register. Size M.

### CD15. Production direction and budgets

- Mastery: Writes a treatment, shot list and costed plan a producer could
  price, with what is generated and what is shot.
- Proof task: Write the plan for a 30 second spot with two cost bands.
- Measured by: A costing function over the plan (none for creative).
- Pass line: Every line has a unit cost and source; the total adds up;
  generated and shot are separate.
- State: not built
- Backed by: skills/creative-director/frameworks/production-budgets.md,
  skills/creative-director/playbooks/production-direction.md
- Taught in: the costed plan in `frameworks/production-budgets.md`; the
  shoot in `playbooks/production-direction.md`; generated against shot in
  `frameworks/ai-asset-direction.md`.
- Gap: Pack text only; costing code belongs to another role and is not called
  from here. Size M.

### CD16. Platform-native creative

- Mastery: Makes work that fits each feed: hook in the first second, sound-off
  reading, native format and safe zones.
- Proof task: Cut one idea into a Reel, a Story and a feed post.
- Measured by: brand-kit safe-zone check and layout check.
- Pass line: No element in an unsafe band; text at or above 24 px; the hook
  frame is named for each cut.
- State: partly built
- Backed by: packages/brand-kit/src/safe-check.ts,
  skills/creative-director/frameworks/platform-native-creative.md
- Taught in: every ratio from one piece in
  `frameworks/platform-native-creative.md`; paid formats in
  `frameworks/ad-format-library.md` and `ad-format-library-2.md`.
- Gap: Zones and sizes are checked; hook and sound-off reading are not. Size
  M.

### CD17. Creative operations at volume

- Mastery: Runs briefs, reviews and sign-offs for many clients a day, with one
  gate and one record per piece.
- Proof task: Run ten pieces through the taste gate and list refusals.
- Measured by: taste-score gate and the pack's consistency governance.
- Pass line: A sheet scored by its maker is refused; each refusal names its
  line; every piece has a record.
- State: partly built
- Backed by: packages/engine/src/marketing/taste-score.ts,
  skills/creative-director/frameworks/creative-operations.md,
  skills/creative-director/playbooks/consistency-governance.md
- Taught in: rounds, records and one gate in
  `frameworks/creative-operations.md`; the audit in
  `playbooks/consistency-governance.md`; coaching in
  `frameworks/coaching-makers.md`; the yardsticks in
  `frameworks/craft-standards-awards.md`.
- Gap: The gate refuses a maker-scored sheet; no scorer runs on a batch until
  the key (4eg). Size M.

### CD18. UAE audience adaptation

- Mastery: Adapts one idea for the UAE's audiences (Emirati, Arab
  resident, South Asian resident): dates, tone, language and what UAE
  rules bar.
- Proof task: Adapt a UAE Ramadan idea for Emirati and South Asian
  resident audiences.
- Measured by: gulf calendar data and the Gulf reader.
- Pass line: Every dated beat lies in the UAE Ramadan phase; each
  audience has its wording risks named.
- State: partly built
- Backed by: packages/engine/src/marketing/gulf-calendar-data.ts,
  skills/creative-director/frameworks/cultural-sensitivity.md
- Taught in: audience differences in `frameworks/cultural-sensitivity.md` and
  `uae.md`; sector craft in `frameworks/sector-government.md`,
  `sector-real-estate.md`, `sector-luxury.md`, `sector-hospitality.md` and
  `sector-fmcg.md`.
- Gap: UAE dates exist; per-audience tone and prohibition rules are pack
  text. Size M.
