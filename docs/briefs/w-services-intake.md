ROLE: WORKER

# What the client answered reaches the agents who make the work

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Branch: `claude/w-services-intake`, from the newest
`origin/claude/w-services-only-five`. Push there only, no pull request.

## The fault (read in the code on 25 December, on main too)

A client answers our form and chat, says yes, and `intake-chat.ts`
`handOver` keeps the signed intake as a file (`signedRef`). Two roads
lead on from there for social, paid ads and search:

- The client's profile (`marketing-dossier-intake.ts`, `profiled` in
  `host-prod/src/client-profile.ts`): fields about the client (offer,
  goal, buyer, proof, contact, areas and more) reach the makers. This
  road works; do not double it.
- Fields of the ORDER (`marketingDossierArea` gives null) reach nobody:
  social channels, cadence, community, access, approvals, launch; ads
  channels, services, campaigns, budget, landing, destination, tracking,
  access, launch; search priorities, locations, spellings, services,
  developer, access, launch.

The onboarding agent writes the `client-brief` with `intake_read`
(`toolhost-intake.ts`), which returns the set-up record, not the signed
chat, and `marketingBriefCheck` (`toolhost-brief.ts`) knows only
`notesData` as the client's word. The walks file a ready-made brief
(`tests/journeys/world.ts:171`), so this road is never tried.

## Goal

Every answer the client signed reaches the agents who need it, in the
client's own words, for social, paid ads and search; a test proves it
answer by answer.

## Decided

1. `intake_read` gets a part `signed`: the order's signed intake (its
   answers, uploads, sector, positioning) with the start form's
   answers. No signed intake for the order: a plain refusal, never the
   older record in silence.
2. The brief task's words tell the onboarding agent to read it first.
   `marketingBriefCheck` counts it as the client's word.
3. The order's own fields travel whole: at submit the code puts them
   beside the brief, by field, word for word (data, never an agent's
   words), and `briefOfBody` hands them to social, ads and search makers
   and reviewers. What the profile already gives is not given twice.
4. One value for one question. Goal, budget and package are asked on the
   start form and again in the chat: the chat shows the form's answer
   and asks whether it holds; a change made before payment changes the
   order itself, its price too. After payment the order stands.
5. An answer nobody can use is not asked: a question with no reader
   after all this goes, from form, chat and Arabic list (the Arabic
   files belong to session 2ehDAU9eN2GumQaRnf: send the line numbers).
6. No agent is added; no client sees how the work is made; nothing here
   asks more questions than today.

## Tests (red first)

- For social, ads and search: a client answers with a different odd word
  in every field; the real road runs (chat, yes, hand-over, brief task
  with a stand-in agent that uses only `intake_read`, sign-off); each
  odd word is found in the maker's task. No filed fixture brief.
- The three walks in `tests/journeys` use that road, not the fixture.
- A list test: every field asked on a form or in a chat of the five
  services has a named reader (file), or fails.
- The chat's new answer to a form question changes the order; two values
  for one question cannot stand.
- Another client's or another order's signed intake is refused.

## Limits

No paid or real model call: the guard against real calls stays on, and
`ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1` for host-prod.
Out of scope: website and logo roads; `org/client-arabic`; talk code
(`talks-*`, `marketing-consult`). Lines at most 80, files about 300.
Never loosen a test. Generated files come from the generators.

## Checks

Typecheck of the touched packages, their suites, `tests/journeys`,
`node --test tools/five-services.test.mjs`, `node tools/check-lines.mjs`.

## Report

Push early. To the lead (address in the start message) and
the judge session_013JoX2gWqNddtE8CPqP3A4U: the hash; a table field by
field: asked where, read by whom; tests with pass and fail counts; what
is not done.
