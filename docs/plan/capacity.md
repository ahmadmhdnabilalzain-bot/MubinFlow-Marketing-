# Capacity: how many clients at once, measured (W-CAPACITY)

Owner rule 4wm: a whole social month (16 pieces for package 1, 30 for
package 2, rule 4wn) is made within 24 hours of payment, for every
client, even when many pay on the same day. Free test: no paid call,
no real order. Run read: 2026-12-21. Numbers are in
`docs/verification/capacity.txt`.

`org/packages.json` still says package 2 is 24 pieces; rule 4wn (newer)
says 30 (6 static, 8 carousels, 8 motion, 8 cinematic). The harness
uses 30. The file needs the lead's correction.

## What was driven

`tools/load-run.mjs` runs the real queue of `packages/queue` (claim,
fair turns, caps, lease, per-minute limit rows, put-back, retry) on an
in-memory PostgreSQL (PGlite), under a virtual clock that moves by
events. The vendors and machines are fakes: each step holds a place
and waits as long as its input says, and the vendor's calls in flight
and calls a minute are enforced (the model's limits are the real rows
of `packages/queue/data/vendor-limits.json`). Every unit ended `done`;
none lost its lease (the harness renews leases as a live worker does).

A month is a graph of steps (`tools/lib/capacity-plan.mjs`), shaped as
`packages/piece-make` makes a piece: a model run for each piece (three
set-up runs first), pictures, Chromium renders, 5 s takes (9 shots,
2.5 takes a shot: 23 a reel), joins, voice, music, the reel join, and a
fake publish. A model step is a unit of the kind `agent-run`; every
other step a unit of the kind `finish-act` (that is how the host
queues finishing). Scenarios: 1, 5, 10, 20, 50 social clients paying
at random inside one hour, 60% package 1 (the split is an input), plus
4 website and 6 logo orders in the same hour.
`tools/lib/capacity.mjs` is the same rules as a plain model (no
database): it agrees with the real queue to the decimal on a month
(see the tables) and answers in milliseconds.

## Inputs (named, because no page states a time)

`generation-specialist/playbooks/queues-and-limits.md`: no vendor page
states a generation time. These are inputs in
`tools/lib/capacity-inputs.mjs`; replace them with a measured run.

| Step | Wait | Basis |
|---|---|---|
| model run | 55 s | load-30: mean 55 s a run |
| picture (4K still) | 25 s | assumed |
| 5 s take (1080p) | 90 s | assumed |
| voice line / music | 12 s / 25 s | assumed |
| Chromium still / motion | 15 s / 90 s | assumed |
| shot join / reel join / encode | 8 s / 60 s / 45 s | assumed |

In flight: video 10, picture 12, voice 10, music 10, model 32 (assumed,
none published: read the consoles). A Render instance: 2 Chromium and
2 ffmpeg at once (assumed). Model limits: Build tier, 300,000 output
tokens a minute; a run asks 40,000 input and 12,000 output tokens
(`RUN_PLAN`).

## Results: the real queue

Time from payment to the whole month made, in hours; queue wait is
from a unit being ready to a worker taking it (all units).
"Today" is what the repository set before this work: 1 process of 4
slots, `finish-act` 2 a client, pieces made one call after another.
"Fixed" is the same queue after the changes below, 1 process of 16.

| clients | today 1x4 | fixed 1x16 | fixed 2x16 | 2x16, video 20 |
|---:|---:|---:|---:|---:|
| 1 | 1.7 / 1.7 | 0.4 / 0.4 | 0.4 / 0.4m | 0.3 / 0.3m |
| 5 | 3.5 / 5.5 | 0.8 / 1.4 | 0.7 / 1.2m | 0.4 / 0.7m |
| 10 | 7.5 / 11.4 | 2.8 / 3.6 | 2.3 / 2.9m | 1.0 / 1.5m |
| 20 | 14.9 / 21.8 | 5.5 / 8.0 | 5.1 / 6.2 | 2.4 / 3.4m |
| 50 | 38.2 / 53.8 | 15.5 / 21.3 | 13.2 / 16.1 | 7.0 / 9.3m |

Month: p50 / p95 hours from payment. `m`: from the model, not the real queue.

Queue wait (minutes, p50 / p95) and the busiest resource:

| clients | today 1x4 | fixed 1x16 | busiest, fixed |
|---:|---:|---:|---|
| 1 | 1.5 / 5.8 | 0.1 / 12.6 | queue slots 40% |
| 5 | 4.5 / 29.6 | 6.8 / 48.9 | queue slots 93% |
| 10 | 10.3 / 60.5 | 39.1 / 151.1 | queue slots 95% |
| 20 | 21.9 / 121.7 | 91.8 / 318.9 | queue slots 99% |
| 50 | 61.7 / 297.6 | 277.6 / 903.0 | queue slots 100% |

Queue wait is longer after the fix, and that is right: a month made
side by side puts its units in the queue together (some 200 at once),
so they wait for a place while the month finishes sooner. Compare the
months, not the waits.

One client alone (package 1 / package 2, empty queue): today 1.6 / 3.0
h, fixed 0.4 / 0.8 h; with no limit anywhere, 0.12 / 0.16 h (the
critical path: set-up, one reel of 9 shots side by side, the join).

## What limits throughput, in the order it bites

1. **Slots.** A unit holds its place while it waits for a vendor (a
   90 s take is 90 s of a place), so 4 places are 2.7 takes a minute:
   50 clients need about 6,400 takes. Today 20 clients take 22 h
   (p95) and 50 clients 54 h. Slots were 95% to 100% busy in every
   scenario of 10 or more clients.
2. **One client's caps.** `finish-act` was 2 a client: a reel's takes,
   a carousel's pictures and the joins of one order could not go side
   by side. Raised to 6, and a big order may use idle places (below).
3. **A piece made in a line.** `piece-make` asked for slides, shots,
   clips and takes one after another: 23 takes of 90 s are 35 minutes
   of a place for one reel before anything else. Now side by side
   (`parallel`, 6 a piece).
4. **The video vendor's calls in flight.** After the three above, with
   plenty of places the busiest resource is video: 10 in flight is
   98% busy and 50 clients take 14.6 h (p95), 20 take 7 h. This is a
   vendor limit, not ours (see "Before launch").
5. **The database claim.** `claim` reads every queued unit: PGlite
   measured 6 ms at 500 queued, 20 ms at 2,000, 100 ms at 8,000, 190 ms
   at 16,000, and all workers take turns under one advisory lock. A
   month side by side can queue some 200 units at once, so 50 clients
   may put 10,000 there. At 2 processes of 16 places the need is
   under one claim a second, so it does not bind yet; at 4 processes
   it will. Measure on the Render PostgreSQL before 4 processes.
6. **Not reached:** the model tier (Build holds 25 runs a minute; 50
   clients ask for about 1,300 runs in several hours: 6% busy),
   ffmpeg 33% and Chromium 25% (2 of each a process), the
   orchestrator's `parallel` 6 (a walk's agents at once for one
   client: a month's model runs are not the long part).

A place that waits for a vendor's gate is a place lost: with 2
processes of 16 places and video at 20, the places are 99% held while
video is 76% busy. More places (2 x 32: 7.9 h p95) cost only waiting
promises; the real cure, later, is to give a vendor its own in-flight
cap in the queue so that a unit does not take a place until the vendor
has room.

Risk found, not changed: the orchestrator's `maxRuns` is 100 runs for
one client and period (`services.ts`). A package 2 month needs about
33 model runs in this plan; if each piece takes three or more agent
runs in the real step loop, 30 pieces reach the bound. Read the real
run count of one month before launch; a rule-keeping bound is the
lead's decision (no gate or review rule was touched).

## What was changed (each with a test)

- `packages/queue`: `QueueSettings.lendClient`. Where no other client
  has a unit within its caps, one client may run up to this many units
  at once; any other client's unit takes the next place that frees
  (`tests/fairness.test.ts`: hard caps without it, 12 with it, a small
  client served first, every client's turn before a second turn).
- `packages/host-prod`: `finish-act` 2 to 6 a client; `queue.slots`
  4 to 16 a process; `queue.lendClient` 12, refused above three
  quarters of the slots, so a new client never waits for a lent place
  (`tests/capacity.test.ts`, `tests/report.test.ts`).
- `packages/piece-make`: slides, shots, clips and the planned takes
  go side by side through a pool (`Refs.parallel`, default 6; 1 is the
  old way). The spend ledger holds the estimate of every call in
  flight (`Ledger.reserve`), a failed call lets the others end before
  the piece stops, `ffmpeg` runs one encode a core (`MARKETING_FFMPEG_MAX`),
  and `liveTakes` takes a process-wide `gate` for the vendor's calls in
  flight (`tests/parallel.test.ts`, `tests/stops.test.ts`). Cost trade:
  with calls side by side a piece can pass its sheet by what is in
  flight when the first charge lands (at most `parallel` calls, each
  at its estimate); with `parallel: 1` it stops after the first.
- `tools/lib/capacity.mjs`: the capacity function (below).

## What each instance and each limit buys

50 clients in the hour; month hours, p50 / p95; busiest resources:

```
1 instance x 16 slots                       15.5 /  21.4
    queue slots 99%, video 69%
2 instances x 16                            13.2 /  16.2
    queue slots 99%, video 90%
3 instances x 16                            13.2 /  15.5
    queue slots 99%, video 94%
4 instances x 16                            13.3 /  14.8
    queue slots 99%, video 97%
2 instances x 32                            13.3 /  15.0
    queue slots 98%, video 95%
4 instances x 32 (video 10 in flight)       11.8 /  14.6
    video 98%, queue slots 95%
4 x 32, video 20 in flight                   6.0 /   7.1
    video 95%, queue slots 93%
4 x 32, video 30 in flight                   3.9 /   4.9
    queue slots 93%, video 92%
4 x 32, video 40 in flight                   2.9 /   3.8
    queue slots 93%, video 85%
4 x 32, video 40, Start model tier           4.4 /   5.2
    queue slots 92%, video 64%
4 x 32, video 40, 1 Chromium + 1 ffmpeg each  3.4 /   5.0
    queue slots 92%, video 66%
```

Read: past 2 instances of 16 places an extra instance buys little
(video binds); raising video in flight from 10 to 20 halves the time
and to 40 cuts it to a quarter. If a take is 180 s, not 90, the video
limit needed doubles (2 instances x 32: video 20 gives 15 h p95, 40
gives 8 h); with 3.5 takes a shot (more retakes) at 90 s, 30 in flight
gives 7.6 h.

## The capacity function (for W-SOCIAL-CALENDAR)

```js
import { earliestReady } from "./tools/lib/capacity.mjs";
const r = earliestReady({ nowMs, pkg: 2, open, inputs });
// r.readyMs, r.hours, r.within24h, r.firstDayMs
```

`open` lists the orders still in the queue,
`{ id, client, kind: "social"|"website"|"logo", pkg, paidAtMs }`;
they are replayed from payment under the same fair rules, so the
answer holds the queue as it is. `inputs` is `defaultInputs()` with
the live figures (instances, slots, vendor limits). `firstDayMs` is
the earliest first publishing day that keeps rule 4wm: 72 hours after
payment, or, when the month would not be ready in 24 hours, 72 hours
after it is ready. It takes about 5 ms.

## Before launch: vendor limits to raise or read

- **Video (Higgsfield or fal): 20 takes in flight** (40 if a take is
  180 s), and 20 or more calls a minute. 50 clients in 24 h with a
  margin of 2.5 times. At 10 the limit alone sets 14.6 h (p95).
- **Anthropic: Build tier** (300,000 output tokens a minute). Start
  (100,000) holds the months of 50 clients (5.2 h) but leaves no room
  for the other runs of the system.
- **Pictures (Nano Banana 3, fal): 12 in flight.** Not binding up to
  30.
- **ElevenLabs: 10 at once** (Pro, not Flash). Not binding.

Also before launch: set `MARKETING_FFMPEG_MAX` to the cores of the
Render plan (the process counts the machine's cores, which on a shared
host is more than the plan's); 2 Render instances of 16 places for 50 clients in
an hour (9 h p95 with video 20); a process-wide vendor gate wired in the
host (`liveTakes({ gate })`, sized to the console figures: the host has
no in-flight limit of its own yet, only calls a minute); the real
generation times in place of the assumed ones; PostgreSQL measured.

## Not done

- The real step loop (orchestrator, `maxRuns`) was not driven: the
  harness releases steps itself. The orchestrator and `piece-make` are
  read, not run, here.
- Times of vendors and machines are assumed, and there is one run of
  each scenario (seed 7).
- PGlite has one connection; PostgreSQL will be faster per query and
  parallel across workers.

## Launch load (LEDGER 4wo): one app server, one pod

Launch runs on one app server (16 places) with 1 or 2 new clients a
day. `tools/launch-run.mjs`, real queue, package 2 clients paying the
same day, video 10 in flight (input), month hours from payment:

- 1 client: 0.8 h (16 cinematic reels: 1.3 h).
- 2 clients: 1.3 h (16 cinematic: 2.3 h).
- 3 clients: 1.7 h (16 cinematic: 3.3 h).
- What breaks next: 5 clients 2.8 h, 10 clients 5.7 h. Nothing breaks
  inside 24 hours up to 10 package 2 clients paying at once on one
  server if the video vendor really gives 10 in flight. The first
  limit past that is the video vendor, then the places.

Disk of the pod for one package 2 month (`tools/lib/capacity-disk.mjs`;
file sizes are inputs from the delivery bitrates, not a measured month:
take 6 MB, reel 70 MB, 4K picture 14 MB, motion render 60 MB):

- Kept as made (takes, joins, renders, finals): 3.7 GB.
- Peak while making (failed takes still on disk): 4.9 GB; with 16
  cinematic reels, 6.4 GB.
- Finals only: 0.9 GB.
- In 60 GB: 12 months at peak, 16 kept as made, 68 finals only.

Rule of thumb: clear a month's takes, joins and renders to storage
once the client approves it; keep 4 to 5 months of working files on
the pod (about 25 GB) and the rest in storage. Measure one real month
and replace the sizes.

## Round 2: runs, vendor gate, disk clean-up

- **Package 2** says 30 pieces in `org/packages.json` already (checked).
- **Runs a month needs** (`packages/worker-service/src/month-runs.ts`).
  Per piece the code can ask for 1 make, 3 senior checks, 2 repairs
  and 2 revision rounds of 2 runs: 10 runs; a month adds about 10 for
  set-up. Worst case for 30 pieces: 310 runs; with a retry for the 10%
  that fail and 20% headroom, 450. Usually a month takes about 110
  runs, so the old bound of 100 would have stopped a normal month. Set:
  the orchestrator's `maxRuns` (host-prod `services.ts`) and the
  service's `runsPerDay` are both 450; a test keeps them above the
  worst month of every package in `org/packages.json`. The turn
  pace (24 runs a turn) is unchanged. Whether every one of these
  runs is counted by the orchestrator was read from the code, not
  driven.
- **Vendor gate** (`packages/host-prod/src/vendor-gate.ts`):
  `hostTakes()` puts media-gen's takes behind one gate for the process,
  sized by `MARKETING_VIDEO_INFLIGHT` (a whole number from 1 to 200;
  anything else is 10). Set it to the console figure (20 for 50
  clients). Nothing in the host makes takes yet; the gate is what
  that wiring must use.
- **Disk clean-up** (`packages/worker-service/src/disk-clean.ts`): the
  clock job `disk-clean`, daily from 03:00 Gulf time. Takes, joins and
  renders of an approved month go to storage; the newest 5 approved
  months stay; past 48 GB of 60 the older ones go first until under
  it. It never moves a final or any other file, never touches a month
  not approved, and removes a file only after storage holds all of
  it. It is a dry run until switched on (`dryRun: false`). The host
  has no storage port yet, so the job says "not connected" until one
  is joined with `cleanDisk` in `JobPorts`.
