ROLE: WORKER

# Brief: the website order as a defined flow

Branch `claude/w-website-flow`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 2 hours. No paid calls.

## Goal (LEDGER 4ke)

A website order is a defined flow in `org/`: each step has a
producer, reviewers, a sign-off and a record, so we can see what each
agent did and how well. Today `org/services.json` has a `website`
service with only `assessment-website`, `landing-page-build` and
`qa-report`, and the site-v3 build runs on the web developer alone.

## Done when

1. Read first: `org/org.json`, `services.json`, `artifacts.json`,
   `lifecycle/*.json`, `role-notes.json`, the hand-off rules the
   lifecycle files cite, and the checks that validate them (find them
   with `grep -rn "artifacts.json" tools`). Follow their formats.
2. New artifacts for a whole site (keep `landing-page-build` as is):
   `website-brief` (account-manager), `website-concept`
   (creative-director; reviewer the client's business read),
   `website-copy` (copywriter; reviewers arabic-editor for Modern
   Standard Arabic, gulf-reader for the cultural read; sign-off
   creative-director), `website-visuals` (generation-specialist with
   blender and graphic-designer; reviewer creative-director; the
   prompts reviewed by generation-specialist before any final),
   `website-build` (web-developer; reviewers quality-reviewer,
   cro-specialist, seo-specialist, creative-director; one review per
   build round), `qa-report` (exists; reuse), and `website-launch`
   (operations-manager sign-off, then client approval). Put them in
   the right lifecycle stages with `needs` that force the order:
   business read and brief, concept, copy and visuals, build rounds,
   QA, sign-off. Add them to the `website` service and set it
   available.
3. A rule in the flow: website Arabic is Modern Standard Arabic, no
   dialect (LEDGER 4ke). The gulf-reader reviews the cultural read
   only on a website.
4. The step record: `org/step-record.json` (or the existing place for
   records if one exists, found in step 1) defines one record per
   step: artifact, role, model, round, started, finished, files,
   verdict, cost in USD, and the reviewer's finding count, so a
   report can show each agent's work and efficiency. Add a checker
   test that every website artifact names a producer and a sign-off.
5. `skills/industry-playbooks/website-order.md`: the flow in plain
   words for the agents, at most about 150 lines: each step, who
   makes, who reviews, what "done" means, what goes in the record,
   the Arabic rule. Other workers will link it from role packs; do
   not edit any role pack.

## Scope

In: `org/`, the checker and test files they need, the one playbook.
Out: every `skills/<role>/` pack, `site-v3/`, `packages/`.

## Decisions made

- Roles and order as above (LEDGER 4ke). UAE only. Lines at most 80
  characters, files under about 300 lines. No compliance claims.

## Checks to run

`npm run -s check:a`, `node --test tools/*.test.mjs`,
`node tools/validate-pack.mjs skills/industry-playbooks`,
`npm run -s gen:check` (run `npm run gen` if it says so).

## Report

The flow in ten lines, files, checks with results. Push to your
branch only; open no pull request.
