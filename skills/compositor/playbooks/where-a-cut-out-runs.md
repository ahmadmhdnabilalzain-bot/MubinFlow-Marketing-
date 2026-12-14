# Playbook: where a cut-out runs and what it costs

Verified: 2026-12-11

## Trigger

Any model cut-out of a still or a film, before the job starts.

## Studied

- `packages/media-gen/src/matte-policy.ts` and `matte.ts`: the rule
  in code. A still always runs on the CPU. A film runs on the CPU
  while the estimate (frames times seconds a frame, 20 s a frame at
  1024 px, measured 2026-12-10) is within 300 s; longer, it goes to
  RunPod, and only if the host has allowed this client's film to
  leave. Why it works: the place and the reason are named before any
  cost.
- Runpod's pricing pages [S44] [S45]: billing is per second from
  worker start to stop, rounded up; cold start is billed; storage is
  billed apart. The 24 GB class was read at 0.75 USD an hour on
  2026-12-10. The price is dated and read again before a quote.

## Steps

1. Count: still or film; frames; long side.
2. Ask `chooseMatte` (or read its words in the job): place, reason and
   CPU seconds. Write the place and the reason in the pass.
3. Still: CPU, no cost. Done.
4. Film within the CPU budget: CPU, no cost. Done.
5. Film over budget: it needs RunPod. Check three things in order:
   - a measured GPU seconds per frame is set; without it the film is
     refused ("not found"), not guessed;
   - the estimate: frames times seconds a frame times the dated
     second price; write it in the pass with the date of the price;
   - the host's yes that this client's film may leave. No yes, the
     job stops with `refused` and the pass says so.
6. After the run, write the charged cost beside the estimate. A
   difference over a quarter goes to the Costing Analyst
   (`costing-analyst`).
7. Paid work is an asset of a signed generation plan and stays within
   its estimate; over it, stop.

## Decision points

- A film just over budget: shorten the frame range or cut out only
  the held frames the shot needs before paying.
- No RunPod endpoint connected: `unavailable`; say so and choose
  another route ([who does the work](
  ../frameworks/who-does-the-work.md)).
- Any matte then goes through the [matte quality](
  ../frameworks/matte-quality.md) numbers; a cheap run that fails
  them is not finished.

## Quality gate

Every job names its place, its reason, its estimate or "no cost", and
the date of the price used. A film that left is backed by the host's
yes.

## Output

Place, reason, estimate, charged cost and the host's yes, as rows in
the `composite-pass`.

## Failure modes

- Sending a client's film out because the CPU is slow.
- Quoting from an old price page.
- Starting a film with no measured seconds a frame.
- Forgetting cold start, which is billed.

## Effort

The routing check: 5 minutes. [judgment]

## Choosing

Pick the place by the job, not by speed:

- A still, any size: CPU. No cost, no host permission needed.
- A film within the 300 s CPU estimate: CPU. Wait; do not pay to
  save minutes.
- A film over budget with a measured seconds-a-frame and the host's
  yes: RunPod, inside the plan's estimate.
- A film over budget with no host yes: stop with `refused`; offer
  the held frames only, or a shorter range, as the alternative.
- A film over budget with no measured seconds-a-frame: refuse as
  "not found"; run a three-frame test first to measure.
- Near alternative: hand roto of the held frames. Right when the
  count is under about 40 frames and the edge is hard.

## Traps

- Reading the price from a page more than a day old.
- Counting only the run, not the cold start and storage.
- Treating a cheap run that failed the matte numbers as done.

## Decision rule

If place, reason and estimate are not all in the pass before the run
starts, do not start it. If the charged cost is over a quarter above
the estimate, the Costing Analyst reviews before the next run.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
- Natron: documentation for 2.5.0, CC BY-SA 4.0; only the cover page read
  today, the command-line options stay on their earlier read [S16453].
