# Phase 4: finishing that survives a restart, with words on screen

ROLE: WORKER

Branch `claude/p4-finish-tool-2`, made from
`origin/claude/p4-finish-tool` (the `film_finish` tool, tip
9991b89f) with the lead branch merged into it first. Time limit
180 minutes. `docs/briefs/p-common.md` binds you (how you work,
checks, rules, report). Report to the lead (the session named in
your kickoff message).

Reading a provider's public price page is allowed and is not a
live call; no request that needs a key is made.

Read first: `docs/briefs/p-common.md` and what it names;
`docs/briefs/p3-agents-make-and-finish.md` (part F) and the
report of part F as the lead gives it in your kickoff;
`packages/finish/`, `packages/edit/` with
`docs/finishing-blender.md`; `packages/queue/` and
`packages/host-prod/` (the table of kinds and handlers; its tests
with two processes on one database); `packages/delivery-profiles/`
(the loudness rule of each profile and the page it cites);
`packages/studio/` (how a title, a lower third and a caption are
rendered, and the Arabic rules); the records unit's
`marketingPieceCost` and its rates.

## Goal

A film's finishing runs as queued work that a dead worker or a
restarted application cannot lose or run twice; a film with words
on screen in English and Arabic can be finished; a file that is
too quiet is refused like one that is too loud; and the machine's
time is costed from a dated table, never from a figure in code.

## Decisions already made

1. **Finishing jobs on the queue.** Each act of `film_finish` is a
   queued unit of its own kind with a lease and a heartbeat, added
   to the production host's table of kinds with its handler; the
   agent's `wait` reads the unit's state from the store; a worker
   that dies in a render loses its lease and the act runs once
   more with the same key; the in-memory jobs stay as the default
   for tests. Proof: two processes on one database, one killed in
   a render; one finishing-act record with outcome done.
2. **Loudness, both ways.** Read each profile's loudness rule and
   the platform page it cites. The checker refuses a file louder
   or quieter than the target by more than the tolerance the
   profile states; where the page states none, the tolerance is
   data with its source and marked as judgement. A test with a
   file at -29 LUFS against a -14 target is refused.
3. **The composite act's gate** reads the production plan: where
   the plan declares compositing, the act needs the rough cut
   signed; where it does not, the act is refused as not planned.
4. **Words on screen.** Titles, lower thirds and captions of the
   timeline are rendered by the studio with true alpha and placed
   by the Blender engine at their times; Arabic is shaped and
   right to left; the studio's own checks (contrast against the
   frame behind, size, safe areas of the profile) run on the
   finished frames, and a failing layer refuses the export with
   the reason. The proof film gains a title and a caption line in
   English and in Arabic.
5. **Machine rates.** A table of operator data: device, price for
   an hour, the page it was read from and the day; one row for a
   CPU machine and one for a GPU machine from a cloud provider's
   own price page read today (say which provider and why);
   `marketingPieceCost` takes its rates from the table; a device
   with no row is listed as unrated, as today.
6. **Proof**: the scripted three-shot film of part F walked again
   with the queue, the words and the rates; you look at the
   finished frames at full size and say plainly what you see,
   Arabic included; every refusal shown once.

## Out of scope

The Resolve engine; generation; the application's screens;
`HANDOVER.md`, `LEDGER.md`.
