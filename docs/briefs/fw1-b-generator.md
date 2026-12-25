ROLE: WORKER

# Fix wave 1, unit B: the agent-file generator

Read `docs/briefs/fw1-common.md` first; its rules R1-R11, checks and
report apply. Branch: `claude/fw1-b-generator`.

## Goal

Each generated `agents/<role>/agent.md` carries, in its "Your role"
section, the facts a role needs that today live only in `org/*.json`,
and its protocol digest carries R1 and R3. Done when the items below
are generated from org data for all 23 roles, tests cover them, and
the checks pass.

## In scope

`tools/lib/build-role.mjs`, `tools/lib/build-digest.mjs`,
`tools/lib/build-notes.mjs`, new helper modules under `tools/lib/`
if a function would pass 30 lines, `org/role-notes.json`, tests in
`tools/*.test.mjs`, and the regenerated `agents/` (`npm run gen`).

## Out of scope

`protocol/`, `skills/`, `packages/`, other `org/*.json` data.

## Items (role section, generated from org data)

1. Classes the role owns: for each, whether a standing release covers
   it and who owns that standing release; for a spending class, the
   line "needs `amount`, a string with two decimals".
2. Artifacts the role makes: their reviewers, signer, consumers and
   hard needs.
3. Artifacts the role reviews or signs: the maker, the signer and the
   signer's manager.
4. Classes owned by other roles that this role works inside or must
   ask for (for example restart, launch, pause of a campaign, sending a
   project plan): class id and owning role.
5. Protective classes of other roles this role may need to ask for.
6. Worked call forms (R8) as a short fixed block for every role.
7. The managing director (no manager): an exact route line for every
   "escalate to your manager" rule, so no rule is left without a
   recipient.

## Items (digest)

8. R1 (client's words go to the account manager) and R3 (never items:
   decline with the alternative) each as one digest line, worded like
   the protocol after unit A; take R2's wording from protocol section
   10 as it stands on your start branch.

Keep the role section before the long shared parts. Keep each new
block short: a list, one line per fact. Generated text obeys the
80-character rule.
