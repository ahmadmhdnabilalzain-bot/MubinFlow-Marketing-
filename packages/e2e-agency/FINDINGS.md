# Findings: one invented client through the whole agency

Client: Nuqta Coffee Roasters (made up here), a speciality roaster in
Dubai, English and Arabic, with a site served from 127.0.0.1. One run of
`tests/agency.test.ts` takes it through intake, onboarding, strategy, the
content calendar, one generated post and one studio post with Arabic,
post-production, the client's approval, publishing to the demonstration
Instagram and the first report. Model answers are recorded here
(`src/recorded.ts`); no model, key or outside host is used. The test
passes when the chain reaches its furthest step and this file names every
break the run showed (the test checks the ids and the files).

## How far it reached

- site (page read): reached, by the web reader alone with `allowLocal`.
- intake, onboarding, strategy, calendar and the post documents: reached,
  by the pilot driver.
- post-production (a picture made and exported): **not reached**, a
  stand-in.
- post made from the files: reached, by the worker service's tick.
- client's approval and release of both posts: reached, by the driver
  through the queue.
- publishing (two posts public on the demonstration Instagram): reached,
  by the action worker, after a limit was set by hand.
- Arabic review: reached by the reader panel on its own; it is not on the
  path.
- first report (weekly update, performance, monthly): reached by the
  driver, after a publishing log was put in by hand.
- client told a report is ready: reached, inbox items of kind to-read.

Stand-ins written for this test (each is a finding below): the exported
picture and its acts (`src/later.ts`, `standInExport`), the platform's
daily limit (`standInQuota`) and the publishing log
(`standInPublishingLog`).

## Ranking

1 stops the client's work at once. 2 stops a part of it. 3 limits how a
part is reached or watched. 4 is a loose end of this test.

## E2E-01 No picture is ever made or exported by the agents

Rank 1. Stage: post-production. File:
`packages/marketing/src/marketing/services/toolhost-finish.ts`.

Every document of both pieces is released, yet the host's service finds
"no file is exported for instagram" for each slot and makes no post. The
designer's `film_finish` export answers "not-ready: the design-deliverable
is in-review: a pass needs it signed off" inside its only task, which ends
before sign-off. The generator's `media_make` (`toolhost-make.ts`) answers
"plan-not-signed" in the same way, and the generation specialist has no
task after the plan is signed. No media job exists at the end, so the
generated piece has a signed generation plan and no generated picture; the
design deliverables name files that exist nowhere. The pilot's host also
passes no finishing engine (`packages/pilot/src/host.ts`). A real client
gets documents and no post until a person or a part not yet joined makes
and records the export. Here the export acts were written by hand.

## E2E-02 No report starts while social posts are in scope

Rank 1. Stage: report. File: `packages/engine/src/marketing/triggers.ts`.

`social-report` needs a `publishing-log` draft (`marketing-lifecycle.ts`).
The log is on-event, and `marketingTriggers`
(`packages/marketing/src/marketing/services/orchestrator-steps.ts`)
starts triggered documents only from the plan, callback events and the
client's requests: nothing starts the log when a post goes out. So the
social report, the performance report, the weekly update and the monthly
report all wait; none existed until the log was put in by hand. A client
that buys social posts gets no report.

## E2E-03 The pilot's host cannot publish: no daily limit is known

Rank 2. Stage: publish. File:
`packages/marketing/src/marketing/memory/capabilities-demo.ts`.

The demonstration capabilities carry no quota. The engine holds every
post as `no-limit-known` (`packages/engine/src/marketing/due.ts`), and
the pilot seeds only these (`packages/pilot/src/seed.ts`). Both posts were
held until a limit was set by hand. The production host may fill the
limits from its own rows; the pilot and the demonstration path cannot
publish at all.

## E2E-04 A bilingual slot posts English only; Arabic is unmarked

Rank 2. Stage: post-made. File:
`packages/marketing/src/marketing/services/post-make.ts`.

A slot whose language is "both" takes the words of the first copy block
(`wordsOf`), so the Arabic block is dropped and the post says only the
English. Every post's action is stored with `carriesArabic: false`, so an
Arabic-only post was released and published with the client's Arabic
setting and every rule keyed on Arabic never applied to it.

## E2E-05 No automated Arabic or logo check is on the release path

Rank 2. Stage: arabic-review. File:
`packages/reader-panel/src/panel.ts`.

No host package (marketing, pilot, worker-service, host-prod) depends on
`arabic-check`, `reader-panel` or `stranger-test` on this base. The Arabic
piece was reviewed only by agents, on recorded answers; the panel, run on
its own over the post's Arabic with recorded readers, said passed. The
gate that calls them before release is another unit's work (round 48,
GATE1); this run shows the path without it.

## E2E-06 No real figures; the alarm goes to nobody

Rank 2. Stage: report. File:
`packages/worker-service/src/figures-jobs.ts`.

The demonstration Instagram gave no figures for the day, so `read-day`
retried and raised the alarm "days not read", whose escalation document
is made by the account manager as a draft and ends "blocked: no-progress"
with nobody to take it. With no person in the loop (`LEDGER.md` 4er) an
escalation needs a rule that ends it. The reports carry the recorded
sample figures, not the client's.

## E2E-07 Report actions end refused, though the client is told

Rank 3. Stage: report-sent. File:
`packages/engine/src/marketing/worker-rules.ts`.

The weekly update and the routine report are stored as actions with a
report payload that no class carries; the action worker refuses both
(`payload-not-for-class`). The owner's inbox did hold three to-read items,
so the client is told; only the operator's list shows two refused
actions, one for each report. The report is shown in the app and is no
platform operation, so the worker should not be handed it.

## E2E-08 A site on 127.0.0.1 cannot be the client's site

Rank 3. Stage: site. File:
`packages/contract/src/marketing-product-client.ts`.

The profile's links and the intake's website must be http addresses of a
named host (`z.httpUrl`), so 127.0.0.1 is refused; the agents' web door
refuses a private address by design. The page was read only by the web
reader called with `allowLocal`; no agent saw it. A real client's public
site is not affected, but a local fixture site cannot go through the
intake, so the research steps could not be driven from the site here.

## E2E-09 Trend watch and rival study are not connected

Rank 3. Stage: report. File: `packages/worker-service/src/unjoined.ts`.

Both clock jobs answer "not connected: the readers of platform figures
are not joined yet". The run goes on; no trend or rival study exists.

## E2E-10 The recorded answers are relabelled samples

Rank 4. Stage: all. File: `packages/e2e-agency/src/recorded.ts`.

Only the calendar, the post's words and its Arabic are the invented
client's own. Every other document is a contract sample relabelled, so
its sector words (a clinic, a home-care firm) are not this client's, and
the deliverables name picture files that exist nowhere. The run proves the
path, not the quality of what the agents would write.
