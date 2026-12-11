ROLE: WORKER

# Round 49: audit every agent against its standard

Base `claude/r48-base`. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: the counts
before and after, the ten gaps that most stop a real client, checks
run. Read `LEDGER.md` 4bd, 4en, 4eo, 4er, 4es first.

The owner asked: is every agent built to the standard, does it act
like a senior person in a real UAE agency, has it mastered the
knowledge and skills its job needs? Each agent has a skill matrix,
`docs/standards/skill-matrix-<agent>.md`, written before much of
the newest code (round 40 to 48 packages: vector-kit, brand-kit,
site-judge, site-audit, arabic-check, reader-panel, stranger-test,
task-visitor, audio-check, a11y walk, connect-wordpress). Many rows
may be out of date both ways.

For each agent in your group:
1. Read its pack (`skills/<pack>/`), its matrix, its evals
   (`evals/<pack>/`) and the code its rows name. Find the code the
   job needs by searching `packages/`.
2. Re-mark every row `built`, `partly built` or `not built` by the
   matrix's own rule: `built` only when its proof can be run today
   with the named tool and its pass line read from the output. Run
   the proof where it runs without a model key or a live account;
   otherwise the row is at most `partly built` and says what is
   missing. Update the summary counts.
3. Add rows for skills a senior UAE agency person in this role has
   and the matrix lacks (what they do in a week, the decisions
   they own, the tools they use, the Arabic and Gulf parts). Each
   new row has the matrix's seven fields.
4. Write `docs/assessment/audit-49/<group>.md`: per agent, what it
   can do today end to end, what is missing (code, knowledge, a
   connection, a proof), ranked by how far it stops a real client,
   each with the file or package and a size (S, M, L).
No live model calls, no keys, no live accounts. No claim of
compliance or of mastery the proof does not show. Never say a
person checked anything. Files: only the matrices of your group and
your audit file. Done when `node tools/check-lines.mjs` passes and
`npm run gen` leaves no uncommitted diff. 120 minutes. Branch
`claude/r49-<group>`.

Groups:
- `web`: web, app, cro-specialist, seo-specialist.
- `brand`: logo, business-kit-designer, graphic-designer,
  creative-director.
- `words`: copywriter, arabic-editor, gulf-reader,
  community-manager, social-media-manager.
- `film`: film-editor, colourist, compositor, sound-designer,
  generation-specialist.
- `client`: account-manager, client-onboarding, managing-director,
  operations-manager, project-manager, costing-analyst.
- `growth`: marketing-strategist, marketing-analyst,
  performance-lead, ppc-specialist, crm-email-specialist,
  trend-analyst, quality-reviewer.
