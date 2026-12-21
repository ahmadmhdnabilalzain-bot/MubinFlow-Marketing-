ROLE: WORKER

# FIX-INTEG-1: make the integration branch green after the night merges

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner: "We're aiming for 0 bugs ... Nothing just get merged like
that and then we struggle in the troubleshooting."

## Known breaks (fix each at its cause, with a test where it is code)

1. `pnpm -r typecheck`: host-prod tests ads-decisions.test.ts:85,
   ads-doors.test.ts:96,123,149 and wire-ads.test.ts:83 (and any other)
   call the ads machine's paid() without the verified payment `event`
   that FIX-GREEN made required. Give each call a realistic event.
2. `npm run arabic`: 12 findings in apps/web/src/messages/ar.json
   me.adsFigures.platform.*: brand names must stay in Latin letters
   (Meta, Facebook, Instagram, TikTok, Google, Snapchat, LinkedIn, X,
   Pinterest), as the rest of ar.json does.
3. tools/social-order-scenario.mjs does not load: "Identifier
   'payment' has already been declared" (const near line 44, function
   near line 216). Rename one, keep behaviour, and run the scenario.
4. tests/journeys/website-launch.test.ts fails 2 of 8 (en and ar) on
   "expected '' to match /4gl|4qt/": the hosting step's line was
   reworded (WL-12, now "tell us where the site should go, so we can
   hand it over"). Read LEDGER entries 4gl and 4qt as quoted in the
   test and docs/verification/w-wire-site.txt, and make the served
   line and the test agree on what those rules require. Do not weaken
   the test to pass.
5. WL-17 (lead ruling): a one-page build passes the page-level SEO
   and GEO gates only (title, description, headings, schema, alt
   text, Arabic and English pairing, links). The site-level gates
   (about page, glossary, Bing check) run at site delivery, when every
   page of the order is built. Change tools/lib/seo-geo-site.mjs and
   its callers to that split, remove the build-only `keep` stand-in in
   website-seats.ts, and add tests for both levels.
6. The client ads-figures page (apps/web/src/app/client/ads-figures)
   is linked from nowhere. Link it from the client home where the ads
   service shows, in both languages, with a test.
7. Then run, on this machine, each in full: vitest in packages/
   host-prod, packages/worker-service, apps/web; `node --test
   tools/*.test.mjs`; `npx vitest run tests/journeys` from the root;
   `pnpm -r typecheck`; `npm run arabic`; check-lines. Fix every
   failure at its cause. A timing test that fails only under load:
   run it alone three times; if it passes alone, report it with the
   numbers and do not change it. tools/arabic-bypass.test.mjs: the
   Arabic in apps/web .../client/finish/[job]/page.tsx and any other
   file it names must enter the gate queue document the test reads
   (docs/verification/arabic-gate-queue.md) with its group; do not
   loosen the test.

## Out of scope

org/rival-gaps/*, org/judging-hold.json, LEDGER.md, HANDOVER.md,
packages/site-runtime (a review owns it), packages/page-templates
and packages/site-forms (a review owns them).

## Branch, time, report

Merge origin/claude/magical-wright-yhgtbn first and again before you
push. Branch `claude/fix-integ-1`; push there only; no pull request;
no sub-sessions. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: each break, cause,
fix, test; then every suite's counts from item 7.
