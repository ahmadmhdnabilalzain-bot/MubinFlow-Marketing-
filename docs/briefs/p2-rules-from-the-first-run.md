# Rules the first real run asked for

ROLE: WORKER

Three workers, one part each: your kickoff message says which
part and which branch. `docs/briefs/p-common.md` binds you (how
you work, checks, rules, report). Report to the lead (the session
named in your kickoff message).

Read first, all parts: `docs/briefs/p-common.md` and what it
names; `LEDGER.md` 4ab, 4ao, 4ay, 4bd, 4be; then what your part
names.

## Part A: words and unknowns (`claude/p2-words`, 120 minutes)

Read `packages/contract/src/marketing-assessment.ts`
(`marketingPromises`), the client brief's contract and its
template in `skills/client-onboarding/`.

1. **A promise is the agency's.** Today a sentence such as "the
   site promises quotes in three days" is refused as a promise of
   a result, because the rule looks for the word. Refuse only
   what the agency itself promises or guarantees of its own work
   (a guaranteed result, "we will double", a stated gain with no
   basis); a description of what a client's own page says, and a
   target stated as a target with its basis, pass. Tests on both
   sides, in English and Arabic.
2. **Not known is allowed wherever a number is asked of a new
   client.** In the first run the client brief had to carry 0 and
   "placeholder" where nothing was known (a budget, a baseline, a
   rate, a target, a date). Every such field of the brief takes
   either its value or "not known" with what would make it known
   and who is asked; no reader may take a missing value as zero.
   Template, example, generated shapes and the readers of those
   fields follow; list each reader you changed.

## Part B: growth from the first week (`claude/p2-growth`, 150 minutes)

Read the first run's lesson: the agents were right about
foundations and held every piece of audience work until month
three. Read the playbooks for the agency's recommendation
(`skills/account-manager/`), the strategist's and the social
media manager's assessment and planning playbooks, the creative
director's and performance lead's reviewer checklists, and
`docs/research/s4-sd.md`.

1. **Two tracks from day one.** A recommendation and a strategy
   carry a foundations track (counting, claims, the path to a
   result) and a growth track (audience and content) that starts
   in the first week on what needs no access and no unproved
   claim: who the business is, how it works, what it knows, its
   people and its craft. Each pack that plans says so in a
   playbook with decision rules, and each reviewer's checklist
   asks for both tracks; an eval scenario fails a plan that
   delays all audience work behind foundations with no reason.
2. **Caution is about claims, not about speed.** A claim that
   needs proof waits for its proof; content that makes no such
   claim does not wait. Say so where the packs now say "wait".
3. **Ambition is stated.** Every plan says what a strong month
   one, two and three look like in the measures that can be read
   (as targets with their basis, `LEDGER.md` 4be), not only what
   will be avoided.
Every changed pack validates; made-up clients only.

## Part C: the viewer's verdict and the site viewer's guard
(`claude/p2-guards`, 150 minutes)

Read `packages/engine/src/marketing/` (the viewer's holds, the
expert's rule, the ready gates), `packages/viewer-frames/`,
`packages/site-look/` whole.

1. **A found problem holds.** Today a piece is held when the
   viewer left a question unanswered, and not when it answered
   with a problem found or with low confidence. Hold on both (the
   floor is a setting), for every release path, "let the expert
   decide" included; the hold names the question and the words.
   Property tests.
2. **The site viewer connects only to what it checked.** Every
   connection the browser makes goes through a small proxy inside
   the package that resolves the name, judges the address by the
   contract's rule and connects to that very address, so that a
   name cannot resolve one way for the check and another for the
   browser; the browser is started so that it can reach nothing
   else. Frames in other processes and workers are covered by the
   same door. After a look has been stopped no further request
   leaves. Where the host gives an outer proxy (as on a machine
   whose network has one), the inner one chains to it and says in
   the answer that the outer one resolved the names. Every
   refusal has a test against a server the test itself runs.
