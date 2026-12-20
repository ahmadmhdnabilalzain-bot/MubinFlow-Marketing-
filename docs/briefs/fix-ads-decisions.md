ROLE: WORKER

# FIX-ADS-DECISIONS: the lead's rulings on the ads review's open items

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

W-REVIEW ads-units (docs/verification/review-ads-units.txt) and
FIX-ADS-ACCESS (docs/verification/fix-ads-access.txt) left items for
the lead. Social campaigns launch with the rest (LEDGER 4vi); money
is spent on these paths, so each item gets a failing test first.

## Rulings

a. Closing an order pauses every campaign still live on it and reads
   it a last time; the client is told.
b. Google joins NO_TOTAL (daily budgets can overspend about twice a
   day): the run watches its spend against the approved total itself.
c. Meta create() that comes back not paused: pause it at once through
   the door (add the pause call), then refuse with the reason.
d. The Meta build key must not change on retry: take the start from
   the order's stored start, never the clock.
e. runReplies: a send refused at the platform is retried up to 3 times
   with backoff, then held and shown to the operator; a message left
   "sending" for over 15 minutes after a crash is shown to the
   operator, never sent twice.
f. Reply figures: number words in English and Arabic (fifty, خمسين)
   are judged as figures.
g. client-messages plainProblems checks our own lines only; creative
   text quoted inside the preview mail is not refused for "order NN"
   or "api".
h. Zernio connect paths: Google ads goes to /v1/connect/googleads/ads,
   Meta ads to /v1/connect/facebook/ads (Instagram ads to
   /v1/connect/instagram/ads), as the TikTok fix did; read the Zernio
   docs (tools/render-text.mjs) and check our API base (ZERNIO_API) and
   version against them; fix if they differ, with the date read in a
   comment.

## Done when

Each ruling has a failing-first test now passing; vitest of every
touched package and tsc clean; check-lines ok; a scripted live proof
of a and c in docs/verification/fix-ads-decisions.txt.

## Files

In scope: worker-service ads-*.ts (except ads-preflight.ts and
ads-order.ts openAdsOrder: FIX-GREEN), host-prod ads-*.ts,
connect-meta, connect-zernio, connect-google ads files, client-
messages plainProblems. Out of scope: index.ts files (ask the lead),
social-*, search-*, LEDGER.md, HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/fix-ads-decisions`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 2 hours. Report: each ruling, outputs.
