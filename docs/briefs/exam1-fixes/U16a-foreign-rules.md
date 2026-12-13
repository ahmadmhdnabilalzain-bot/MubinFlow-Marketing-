ROLE: WORKER

# Brief U16a: no foreign regulator as a rule

Owner direction, 13 December (`LEDGER.md` 4fq): UAE only.

Branch `claude/fix-u16a-foreign-rules`, created from
`claude/optimistic-curie-ohnre9` at its current tip. Report with
send_message to session_01MHFn2pwRS2woUkdnhv1mdf. Time limit: 90
minutes. Open no pull request.


## Goal and done-when

No pack in your set cites another country's law, regulator or
regulator's ruling as a rule, a yardstick or a source for what an
agent should do. Done when the grep below finds no such citation in
your set, every pack you touched passes `validate-pack`, and the
checks pass.


## Decided by the lead

- Removed as rule sources: the UK ASA and CAP codes and their
  rulings, BCAP and Clearcast, the US FTC and its staff reports, the
  EU AI Act, GDPR used as a rule (not as a fact about a global
  platform), and any other foreign regulator or statute.
- Each rule that rested on one is anchored to UAE law or a UAE
  regulator you open and cite (for example the UAE consumer protection
  law and its executive regulation on misleading offers, the UAE Media
  Council's advertising standards, the UAE personal data protection
  law), or kept as the agency's own practice tagged `[judgment]` with
  no foreign source. Never invent a UAE rule: where none is found,
  `[judgment]`.
- Kept: international standards bodies and professional bodies that
  are not regulators (ISO, ITU, W3C, IEC, EBU, the American
  Statistical Association's statement on p-values); global platforms'
  own policies that apply in the UAE (Meta, Google, TikTok, Snap, X,
  LinkedIn, Apple); UAE regulators (the CMA that succeeded the SCA,
  DFSA, FSRA, VARA, the Media Council, TDRA, the Central Bank).
- Delete each foreign source entry from `sources.md` once nothing
  cites it, and renumber nothing: leave the gap.
- `docs/verification/gcc-markets.md` records a retired pack: delete
  it, and remove any index line that points to it.


## Files you own

- `skills/compliance/`, `skills/cro-specialist/`, `skills/taste/`,
  `skills/social-media-manager/`, `skills/managing-director/`,
  `skills/measurement/`, `skills/industry-playbooks/` and their
  `evals/` folders
- `docs/verification/`

Out of scope: every other pack (U11 and U12 cut their own), `org/`,
`protocol/`, `packages/`.


## Grep

    grep -rnIE "\bASA\b|CAP Code|BCAP|Clearcast|\bFTC\b|Ofcom|UK IPO|\
    EU AI Act|\bGDPR\b|CCPA|CAN-SPAM|TCPA|PECR|\bICO\b|Trading \
    Standards" <your folders>

Read every hit: some are kept kinds (the statistics ASA; DSA meaning
Dynamic Search Ads; CMA meaning the UAE Capital Market Authority).


## Checks

- `node tools/validate-pack.mjs skills/<pack>` for each pack touched
- `npm run gen`, `node tools/check-lines.mjs`,
  `node tools/check-org.mjs`
- `node --test tools/*.test.mjs` (two known failures: the web.mjs and
  capture.mjs "loads its package" tests; nothing else may fail)


## Report

The branch tip; per file, the foreign citation removed and what now
anchors the rule (UAE source with its id, or `[judgment]`); the check
results.
