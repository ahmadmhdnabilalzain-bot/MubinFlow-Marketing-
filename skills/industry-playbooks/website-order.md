# The website order: who makes, who reviews, what done means

Verified: 2026-12-16. No client is named here. The flow is defined in
`org/artifacts.json` and the lifecycle files; the record in
`org/step-record.json`. [judgment] tags mark house choices.

## The rule that comes first

- Website Arabic is Modern Standard Arabic, no dialect (LEDGER 4ke).
  The arabic-editor checks it. The gulf-reader reads `website-copy`
  for the cultural read only, never for dialect or grammar.
- The gulf-reader reviews a website only when it holds Arabic copy.
- UAE only: no other country's law, calendar, regulator or market.
- No claim of compliance, certification or regulator acceptance.

## The steps, in order

Each step needs the one before it signed off. Nothing starts early.

1. **Business read and brief.** `assessment-website` and the
   `client-brief` are signed off first. The account-manager writes
   `website-brief`: goals, pages, audience, proof, limits.
   Reviewer: marketing-strategist, who checks it against the business
   read. Sign-off: operations-manager.
2. **Concept.** The creative-director writes `website-concept`: the
   idea, page map, look and tone. Reviewer: marketing-strategist, for
   the fit to the client's business. Sign-off: creative-director.
3. **Copy and visuals**, in parallel, both from the signed concept.
   - `website-copy`: the copywriter writes every page in English and
     Modern Standard Arabic. Reviewers: arabic-editor (language),
     gulf-reader (culture). Sign-off: creative-director.
   - `website-visuals`: the generation-specialist makes images and 3D
     with Blender, and the graphic-designer makes the graphics.
     Reviewer: creative-director. The generation-specialist reviews
     every prompt before any final is made. Sign-off:
     creative-director.
4. **Build rounds.** The web-developer builds `website-build` from the
   signed copy and visuals. Each round gets one review from each of
   quality-reviewer, cro-specialist, seo-specialist and
   creative-director. The next round starts only on their findings.
   Sign-off: operations-manager.
5. **QA.** `qa-report` (tracking, links, speed, access) on the build.
   Reviewers: seo-specialist, cro-specialist. Sign-off:
   operations-manager.
6. **Launch.** The project-manager prepares `website-launch`. The
   operations-manager signs off, then the client approves. Only a
   person releases the site live.

## What "done" means

- A maker is done when the artifact meets its template and the
  maker's own checks pass, and the report says so with evidence.
- A reviewer is done when each finding is written with where, what
  and the fix, and a verdict is given.
- A step is done when the sign-off agent has signed it off. A finding
  left open blocks sign-off.
- A build round is done when its four reviews are in and every
  finding is fixed or answered.

## The record

Every step writes one record to `org/step-record.json`'s format, one
per maker round and one per review. A record holds: artifact, role,
kind (make, review or sign-off), model, round, started, finished
(UAE time), files, verdict (approved, changes-asked, rejected), cost
in USD, and the number of findings a reviewer raised (0 for a maker).

- Write it when the step ends, not later.
- Cost is what the step spent, 0 if nothing was paid for.
- A report adds the records up per agent: rounds, findings, cost and
  time, so the lead sees each agent's work and efficiency.

## Common mistakes

- Writing Arabic in a Gulf dialect on a page.
- Asking the gulf-reader to fix grammar, or the arabic-editor to rule
  on culture.
- Making a final visual before its prompt is reviewed.
- Starting a build round before the previous round's findings are
  answered.
- Skipping the record because the step was small.
