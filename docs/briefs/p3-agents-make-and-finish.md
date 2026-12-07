# Phases 3 and 4: the agents make and finish the media themselves

ROLE: WORKER

Three parts, one worker each, file sets apart; your kickoff
message names your part and branch. Time limit 240 minutes.
`docs/briefs/p-common.md` binds you (how you work, no live call,
keys only through the Secrets port, checks, rules, report). Report
to the lead (the session named in your kickoff message).

| Part | What | Branch |
|---|---|---|
| M | the tool by which an agent makes media | `claude/p3-make` |
| F | the tool by which an agent finishes a film | `claude/p4-finish-tool` |
| R | records the two need, and the cost they prove | `claude/p3-records` |

Part R starts first and reports its record shapes to the lead
within 40 minutes; M and F start from the lead branch, define the
ports they need and are joined to R by the lead's word.

Read first, all parts: `docs/briefs/p-common.md` and what it
names; `docs/briefs/p-roster-eight-agents.md` (the film path: a
signed production plan, a generation plan with assets, estimates
and attempts, the paid-request rule, rough cut, the grade, sound
and composite passes, the video deliverable); the engine's
generation rule and reviewers-when; `packages/media-gen/` (the
adapters and their price tables: pictures through OpenAI and
Google, film, music, effects and voice through Higgsfield and
ElevenLabs); `packages/edit/` with `docs/finishing-blender.md`
and `docs/finishing-resolve.md`; `packages/delivery-profiles/`;
`packages/viewer-frames/` and the viewer's hold rule; the tool
host (`packages/marketing/src/marketing/services/toolhost*.ts`)
and how `media_render` is built, bounded and recorded;
`LEDGER.md` 4be, 4bf, 4bg, 4bh, 4bk.

## Goal

With no person in the middle: the generation specialist turns a
signed generation plan into the stills, shots, voice, music and
effects it names, each paid request allowed by the plan and
recorded with its real cost; the film editor, colourist, sound
designer and compositor turn those into a finished film through
the finishing engine; the result passes its platform's delivery
profile and the viewer before a reviewer sees it.

## Decisions already made

1. **Part M: `media_make`.** One tool. Input: the client, the
   signed generation plan and the asset of it to make, the prompt
   and references as the plan states them, a key that makes the
   call act once. The host, not the agent, picks the adapter from
   a route table that is data (kind of asset and need, to model
   and adapter, with the date and reason of each row; pictures to
   the two direct picture adapters, motion and sound to
   Higgsfield and ElevenLabs as `LEDGER.md` 4bg decides). The
   paid-request rule runs first: no signed plan, an asset the plan
   does not name, a still not yet approved before its motion, an
   attempt beyond the plan's attempts, or a cost over the asset's
   estimate is refused before any request. Every attempt is kept
   with its prompt, seed, model, cost and file; a redo names the
   attempt it replaces and why (the 10 to 20 percent of redoes the
   owner accepts are counted and shown, never hidden). The result
   is looked at by the viewer before the agent may call it
   usable. With no key stored for an adapter the tool answers
   "not connected" naming the adapter, and a scripted adapter
   stands in for tests and the pilot.
2. **Part F: `film_finish`.** One tool with acts: conform a rough
   cut from the timeline data, grade, mix, composite, export. The
   engine is chosen by data (the Blender engine by default; the
   Resolve engine where a host says it is installed and licensed;
   the draft engine only for a draft, and a draft is never a
   deliverable). Each pass is a document of the roster (rough-cut,
   grade-pass, sound-pass, composite-pass, video-deliverable) and
   the tool refuses a pass whose earlier pass is not signed.
   Export goes through the platform's delivery profile and its
   file checker; a file that fails is refused with the reasons.
   Machine time and the device used are recorded for each act.
   Long acts run as jobs: the tool answers at once with a job, and
   the agent's next step waits for it through the worker service.
3. **Part R: records.** In the contract, the collections table,
   the memory store, the file host and the PostgreSQL host:
   (a) a connector ledger (client, key, shape, steps, outcome)
   with an atomic claim, and a store-backed ledger the Meta
   connector's ledger port can be given; (b) a media attempt
   (asset, attempt, model, prompt, seed, cost, file, replaced-by,
   reason); (c) a finishing act (pass, engine, device, machine
   milliseconds, file); (d) a service price for a client and
   period (service, monthly price, the tier chosen), written by
   the tier choice beside the two budgets; (e) the cost of a
   finished piece computed from (b), (c) and the run records, by
   kind and craft, which replaces a demo setting in the cost table
   only when at least five finished pieces of that kind exist, and
   is shown beside the setting until then.
4. **Nothing names a model or provider to a client.** Attempts and
   routes are operator-only; the hidden-names rule covers every
   client screen and document.
5. **Proof, scripted, no model and no paid call**: a generated
   film of three shots walked from a signed generation plan
   through `media_make` (scripted adapters, one redo, one refused
   over-estimate, one refused unplanned asset) and `film_finish`
   (the Blender engine on the made files) to a deliverable that
   passes a reel profile and the viewer; the cost of the piece
   computed from its records; every refusal shown once. Say what
   the frames of the finished film looked like.
6. Counts, agent files, generated files and packs' `tools.md`
   follow; the full check passes.

## Out of scope

The adapters and the engines themselves; the application's
screens; `HANDOVER.md`, `LEDGER.md`.
