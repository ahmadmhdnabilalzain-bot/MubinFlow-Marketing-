ROLE: WORKER

# W-CAPACITY: how many clients at once, measured

Goal: know, with numbers, how many orders the system makes in
parallel and where it chokes, before launch. Owner rule 4wm needs a
whole social month (16 or 30 pieces) made within 24 hours of
payment, for every client, even when many pay on the same day.

Today: work runs through the queue in packages/host-prod/src/queue.ts
(per-client limits by kind, QUEUE_DEFAULTS from marketing-queue) and
the orchestrator in packages/host-prod/src/services.ts (parallel 6,
maxRuns 100). Nobody has measured throughput.

Build, all on fakes, no paid call:

1. A load harness (tools/load-run.mjs) that drives the real queue,
   orchestrator and step loop with fake model, picture, video and
   publish ports. The fakes wait as long as the real vendors do
   (take the waits from the pack or record them as named inputs:
   model call, picture, 5 s video clip, reel join), and enforce
   vendor limits on requests in flight and per minute, as named
   inputs.
2. Scenarios: 1, 5, 10, 20 and 50 social clients paying in the same
   hour (mix of package 1 and package 2 with the default split), plus
   a background of website and logo orders. Measure the time to a
   finished month for each client, the queue wait, and the busiest
   resource.
3. Find what limits throughput (queue settings, the orchestrator's
   parallel, vendor limits, CPU for ffmpeg or Chromium, the database)
   and fix what is ours: settings that should scale with instances,
   per-client fairness so one big order cannot starve others, and
   video and picture calls made in parallel within a client's order.
4. A capacity function the W-SOCIAL-CALENDAR check can call: given
   the queue now and the vendor limits, the earliest time a new month
   would be ready. Put it in tools/lib/capacity.mjs with tests.
5. Write docs/plan/capacity.md: the numbers per scenario, the limit
   found, what each extra Render instance or higher vendor limit buys,
   and which vendor limits must be raised before launch (named, with
   the figure needed).

Rules: free; no paid calls; no real orders; do not change gates or
review rules to go faster. Lines at most 80 characters, files under
about 300 lines, functions under about 30. British spelling.

Done when: the harness runs all scenarios and the numbers are in
docs/plan/capacity.md and docs/verification/capacity.txt; the
fairness and capacity tests pass; any setting change has a test.

Lean rules: `docs/briefs/attachments/lean-rules.md`.
Branch `claude/w-capacity`; push there only; no pull request. Time
limit 150 minutes. Report: the numbers, the limit, the changes.
