ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

# The red list, second half

Read docs/briefs/attachments/lean-rules.md first.

Goal: the pull request's check passes. Session 2dRPNkMGN2ZGjRrjYe has the
first half (types, product, pool-audit-full, no-small-limits, social-film,
weak tests); do not touch those. Done when each test below passes for the
right reason. Branch `claude/w-red-list-2` from
`claude/adoring-rubin-ijyjx6`; open no pull request; push after each point;
report to the lead session_013JoX2gufpA9B8Vif9hnGGA by send_message.

Mend causes. Never skip, loosen or delete a test; a test that states a rule
the owner has replaced is changed to the new rule, with the ledger number.
Settled answers: `org/settled/README.md` stands above all.

1. tools/card-fidelity.test.mjs:115 "the real repository's cards drop
   nothing that is not known": cards of 4nt and 4ty lost clauses: write the
   cards whole again from LEDGER.md (docs/ledger/readings/ has the full
   originals).
2. tools/rules-u03.test.mjs:283: skills/blender/playbook-3d-routes.md needs
   its "fits" and "does not fit" line.
3. tools/rules-u08.test.mjs:228: example-surf-club-film.md is clean now:
   take it off the LEGACY list.
4. tools/workflow-gaps.test.mjs:24: SOC-12 names a test title that is no
   longer there (one free round per social post, 5ba): name the true one.
5. tools/gen-models.test.mjs:54: org/pool-ingests.json names study files of
   other models. It is a record of file names, not a generation path: give
   the scan that one record as an exact exception with its reason; every
   real path stays scanned.
6. tools/packs-match-rules.test.mjs:161: skills/web-developer/tools.md:267
   "waits for the owner": say it as the settled answers have it.
7. tools/rules-u07.test.mjs:51: the generation-specialist stretch rubric
   lost its pass mean: the settled mark is 2.7.
8. tools/arabic-bypass.test.mjs:19: tools/lib/national-dress.mjs holds
   Arabic words to look for, never shown: its rule in
   tools/lib/arabic-scope.mjs, with that reason.
9. tools/no-hosting.test.mjs:12: mended by the lead; check it.
10. tools/social-layers.test.mjs:99: on the runner Chromium is not at
    /opt/pw-browsers/chromium: the renderer must take the path the workflow
    gives (MARKETING_STUDIO_CHROMIUM), as its neighbours do.
11. Then the parts of the newest finished run of pull request 69 not named
    here (`gh api repos/.../commits/<sha>/check-runs`): tools-tests 1 and 6,
    package-tests, journeys 1.

Checks: each named test alone with `node --import tsx --test`, then
`node tools/check-lines.mjs`. No full suite: the pull request runs it. Lines
of 80 characters at most. The repository is public: no private word.
Report: per point, the cause and what you changed; what is still red.
