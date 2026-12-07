# Phase 1: a client who gives only a website still gets its study

ROLE: WORKER

Branch `claude/p1-site-only`. Time limit 120 minutes. Make the
branch from the lead branch, then merge `origin/claude/p2-words`
(it lets every number of the brief be "not known" with who is
asked). `docs/briefs/p-common.md` binds you (how you work, checks,
rules, report). Report to the lead (the session named in your
kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4be, 4bh; `packages/contract/src/`
`marketing-art-client-brief.ts` and `marketing-fields.ts`;
`skills/client-onboarding/` (SKILL, the brief's playbook, template,
example, `checklists/signoff-review.md`);
`skills/account-manager/checklists/onboarding-review.md` and
`brief-standard.md`; the engine's next steps for a client brief and
what each later document needs from it
(`packages/engine/src/marketing/`); the pilot's self-serve walk.

## Why

A self-serve client was run with real models, with a website and
nothing else. The onboarding agent wrote an honest brief: most of
it "not known", each with who is asked. The account manager
returned it twice, because its checklist returns any brief with an
unmet line, and the third version was blocked because the zone
field takes only `mainland` or `free-zone`. Nothing else ran: no
study, no assessment. Each agent was right by its rules. The rules
are wrong for this client: a real agency studies the business from
what is public while it waits for the client's answers, and the
owner's plan is that the study and the recommendation come first
and the client chooses from them.

## Goal

A self-serve client who gives a website gets a signed brief that
says plainly what is known, what is observed and what is asked;
the study and the nine assessments run on it; the questions reach
the client once; and every document that truly needs an answer
waits for that answer and nothing else does.

## Decisions already made

1. **Every fact the client alone knows may be "not known".** In
   the brief: the zone, the licence and its authority, each permit
   (held, outstanding, or not known), the payer of the platforms,
   buyer and user, and any other field the first run forced (read
   the contract for enums and required strings with no "not
   known" form and list them in your report). The form is the one
   `p2-words` made: the value, or not known with who is asked.
   A regulated verdict of "unsure" keeps its present rule: the
   client releases every piece.
2. **A brief has a standing, computed by the engine**, never
   written by an agent: `complete`, or `awaiting-client` with the
   list of fields asked. An `awaiting-client` brief of a
   self-serve client is signable: the account manager's checklist
   and the onboarding sign-off checklist return it for a fault
   (a value stated with no source, an observation written as the
   client's word, a question that the intake already answers, a
   missing question), never for an honest "not known".
3. **The questions are one document for the client**: the brief's
   not-knowns, grouped and worded for a client, each with why it
   is asked and what waits for it; made by the onboarding agent
   with the brief, sent once (the client's screen and inbox in the
   product; in the pilot, a file and a line on the page). The
   answers come back as intake; the onboarding agent then writes
   the next version of the brief. Nobody escalates a missing
   answer to a manager: a missing answer is a state, not a fault.
4. **What waits and what does not.** The access checklist, the
   research dossier, the nine assessments and the agency's
   recommendation need only a signed brief of either standing.
   Each later document declares, as data, the brief fields it
   needs (for instance the measurement plan needs the goal and
   the baseline; a calendar needs the approver); the engine holds
   exactly those documents until the fields are known and names
   the fields on the page. The recommendation states what it
   assumed where the brief says "not known", and its tiers stand
   for the missing budget (the no-budget state already exists).
5. **A client who came by proposal** keeps today's rule: the
   brief must be complete against the proposal.
6. **Proof, scripted, no model**: a self-serve client with a
   website only: the brief is signed as `awaiting-client`, the
   question document exists, the study documents open, the
   measurement plan is held with its fields named; answers
   arrive, version 2 is `complete`, the held document opens. A
   brief that states an unsourced value is returned. A proposal
   client with a "not known" goal is returned.
7. Packs, templates, examples, checklists, evals, document shapes
   and generated files follow; the full check passes. If the three
   tests of `p1-targets-host.test.ts` ("the standard tier carries
   the sums the client entered") still fail from the merge, say so
   and leave them: another unit corrects them.

## Out of scope

The application's screens; the recommendation's tiers and prices;
reviews; `HANDOVER.md`, `LEDGER.md`.
