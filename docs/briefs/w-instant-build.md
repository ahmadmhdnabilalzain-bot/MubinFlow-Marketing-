ROLE: WORKER

# W-INSTANT-BUILD: no days outside social; a live build progress bar

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner (LEDGER 4xm): "in website service, there is no 2 days or
nothing. We develop straight away. ... there should be like a progress
bar in the app ... showing where are we in the building. ... the whole
website, once the concepts are approved, in general cases, to be done
in like 30 minutes or an hour. ... Website, logo, anything else, it
goes instant straight away." Social packages keep their windows (4xa
scripts within 2 UAE working days, 4xb first day 5 working days).

Today packages/worker-service/src/order-steps.ts gives each automatic
website step a number of DAYS (concept 2, design 2, build 3 ...), and
website-order.ts tells the client "done by <date>" from daysFor and
dateAfter. That promises about two weeks.

## Goal

1. Outside the social packages, no step waits on a clock and no client
   text or screen promises days or a date for our own work:
   - replace the per-step `days` with an expected time in minutes,
     taken from measured step times (a small table of medians, seeded
     from the recorded runs in docs/verification and lab/, updated from
     each finished run's own timings); the website total after concept
     approval targets 30 to 60 minutes;
   - every message that said "by <date>" for our work says the step
     and the time left in minutes or hours instead;
   - search the other non-social order flows (logo, seo, ads, ugc and
     photo-video sign-up, combos) for any day-based estimate of our
     own work or any scheduled delay before work starts, and remove
     it the same way. Waits that are the client's own move (approve a
     concept, a kit, ad money) stay; the client can act at once. Ads
     money approval is never skipped.
2. A live build progress bar in the client app for website and logo
   jobs (apps/web: lib/job-stage.ts, components/client/job-progress
   .tsx, the job page): current step in plain words, steps done of
   steps total, a bar, and time left from the measured table; it
   refreshes while the job runs (poll the job every few seconds or use
   the existing live update path, whichever the app already has).
   English and Arabic strings go through the existing i18n files;
   new Arabic lines are held in English per org/client-arabic rules,
   like the other new lines.
3. A run slower than the target is flagged to the lead (an alert line
   through the existing owner/lead alert path), not shown to the
   client as a failure.
4. Tests: a test that fails if any non-social order step or client
   text promises days or a date for our own work (scan AUTO_STEPS and
   the order texts); a test of the progress maths (done/total, time
   left, a step slower than expected); a component test of the bar.
5. Live proof (4kg): run the existing website order proof script (the
   scripted door or journey proof for website-order in worker-service
   or apps/web scripts) with recorded stand-ins, show the messages and
   the progress rows over the run, file them in
   docs/verification/w-instant-build.txt.

## Files

In scope: packages/worker-service/src/order-steps.ts, order-texts.ts,
website-order.ts, client-messages.ts, logo-*.ts, seo*.ts, ads-order
*.ts, ugc*.ts and their tests; apps/web/src/lib/job-stage.ts,
components/client/job-progress.tsx, app/client/job/**, messages files.
Out of scope: social-*.ts (W-SCRIPT-FIRST owns them), tools/lib
(W-OWN-SITE-3 owns the concept tools), LEDGER.md, HANDOVER.md,
docs/briefs.

## Checks

vitest and tsc --noEmit in worker-service and apps/web (all files);
node tools/check-lines.mjs.

## Branch and report

Branch `claude/w-instant-build`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 2 hours. Report by send_message to the lead: what
changed, the measured step-time table and where it came from, the
test counts before and after, the proof file.
