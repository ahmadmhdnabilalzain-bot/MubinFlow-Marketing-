ROLE: WORKER

> STOP (owner, 21 Dec 17:03Z): W-OWN-SITE-3 is closed. Run nothing
> more (no website-concept, no paid step) and push nothing. The new
> lead's W-OWN-SITE-4 owns this branch now.

# W-OWN-SITE-3: our own website's concept previews, owner-judged

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner's first case study is the upgrade of our own website, order
`mubinflow-ae-site` (LEDGER 4vi, 4wq, 4xd). The visual work goes
through the coded flow only (4lc): the order, its lifecycle, the step
loop, the flow tools. No hand-written prompt or side script makes
anything.

The owner rules (4xe, refined by 4xl): "fine move in the regular
workflow. we just avoid the judge". So for this order the regular flow
runs whole: the council's picks, the creative director's team writing
the concepts, the creative director's reviews that send weak concepts
back with reasons, and its sign-off. Only the judge is off: no floor
judge against rival sites, no judged score or pass mark. After the
creative director signs off, the concepts stop at the owner, who has
the final word (pick, reject with reasons, or ask for changes).

## Where it stopped

lab/w-site-mubinflow/preview/run3.txt: all five concepts held because
the floor judge could not capture three floor sites: every capture
failed with "page.evaluate: ReferenceError" (likely a helper name the
TypeScript loader injects into the function passed to page.evaluate).
The floor judge is off for this order now, but the capture is used by
the website service for every client, so the bug is still fixed.

## Goal

1. Fix the capture at its cause (tools/capture.mjs and what it calls),
   with a test that the capture of a local fixture page works under
   the same loader the run uses.
2. Owner as judge (4xe), as code, not as a skipped step:
   - the order (jobs/mubinflow-ae-site/order.json) carries
     `"judgeBy": "owner"`; every other order keeps today's default;
   - the concept-preview step and the later site steps read it: with
     "owner" they never call the floor judge or any judged mark; the
     creative director's review loop and sign-off run as usual; each
     signed-off concept ends in the state `awaiting-owner` with its
     pictures and its hard-check results;
   - the owner's answer comes back through the order's existing review
     path (pick, reject with reasons, change) and feeds the next loop
     the same way judge reasons do (4kz, 4lb);
   - a test, tools/own-site-owner-judge.test.mjs, fails if for an order
     with judgeBy "owner" a floor-judge call or judged mark is made,
     or the creative director's review is skipped, or the order is
     approved without an owner answer; and shows that an order without
     judgeBy still calls the judge.
3. Hard checks still run and are never skipped: the 4sd bans, and for
   the built site dead links, covered or unclickable controls, console
   errors, accessibility and speed (the FIX-SITE-QA gate). These are
   bug checks, not taste.
4. Run the order's preflight, then the concept-preview step through
   the same command that wrote run3.txt (tools/concept-preview-run.
   test.mjs and tools/lib/preview-run.mjs show it): five concepts,
   Nano Banana 3 via fal (the key is on the environment). Loop with
   the creative director as the flow allows (seat calls only, no
   Anthropic API key, 4us), then stop at the owner.
   Spend cap USD 30 for this unit (hard stop;
   4la records every paid call).
5. Do not call any visual good or bad yourself (4tr). Report facts:
   what each concept is, its picture paths, its hard-check results.

## The owner's answers to the client brief's open items

Update jobs/mubinflow-ae-site/docs/client-brief.json openItems to
answered (no address or secret in any committed file):
- form inbox (4xg): the code reads the host setting SITE_FORM_INBOX;
  the value is never committed.
- Start button (4xh): opens the client app on Render, read from the
  setting SITE_APP_URL (never hard-coded).
- footer social accounts (4xi): confirmed as the owner's own.
- review (4xj): no review window, no silence-means-approve; the owner
  reviews live. Work fast: send the lead each concept's pictures as
  soon as it is made (send_message with the picture paths), do not
  wait for all five.
- Insurance Brokers page (4xk): build it from
  docs/briefs/site-v3-client/insurance-brokers.md.

## Done when

The capture test and the owner-judge test pass; run4.txt is in
lab/w-site-mubinflow/preview/; jobs/mubinflow-ae-site/docs/
concept-preview.json is written by the flow with five concepts in
`awaiting-owner`; docs/verification/w-own-site-3.txt lists each
concept, its picture paths, the hard-check results and the spend.
check-lines ok; vitest and tsc clean in every package you touch.

## Files

In scope: tools/capture.mjs and its helpers, tools/lib/preview-*.mjs,
tools/lib/concept-*.mjs, tools/lib/make-concept*.mjs and floor-gate
(fixes and the judgeBy switch only, with tests),
lab/w-site-mubinflow/**, jobs/mubinflow-ae-site/**. Out of scope: the
judge's standards and the pool (report only), apps/web, LEDGER.md,
HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/w-own-site-3`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 3 hours. Report: the capture fix, the judgeBy
switch and its test, the five concepts with picture paths and
hard-check results, spend.
