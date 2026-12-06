# Phase 3: Higgsfield behind the Media port

ROLE: WORKER

Branch `claude/p3-higgsfield`. Time limit 150 minutes.
`docs/briefs/p-common.md` binds you (how you work, adapters,
checks, rules, report). Report to the lead (the session named in
your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4k, 4ad, 4ae, 4ar; `docs/research/s4-sb.md`,
`s4-sb-leaders.md`, `s4-se-film.md` (the public rankings and terms
as read on 2026-12-06); the whole of `packages/media-gen/` (its
README, `types.ts`, `prepare.ts`, `queue-film.ts`, one picture
adapter and one film adapter, the price tables, the tests);
`packages/marketing/src/marketing/ports/media.ts`.

## Why

The owner's decision: pictures and film are generated through
Higgsfield, each job on the best model for it, with the first
attempt right in about nine cases of ten. The package has adapters
for other providers and none for Higgsfield.

## Goal

Higgsfield's interface behind the Media port: every picture and
film model it serves as data, a routing table that picks the model
for a job, and a bench on which the lead can test models blind.

## Decisions already made

1. **The interface is read from Higgsfield's own pages for
   developers**: how a request is authenticated, how a job is made,
   waited for and fetched, the errors, the limits, and which models
   the interface serves. A model that exists only in the provider's
   own application is listed as "not served by the interface".
2. **The catalogue is data**, one row for each model as the page
   names it: its kind (picture; film from words; film from a
   picture; speech to camera; enlargement; any other the page
   lists), sizes and shapes, lengths, frame rates, what references
   it takes (pictures, a first and last frame, a kept character),
   whether it makes sound, its price in the provider's unit and in
   money where the page gives the rate, each with address and
   date. The owner named GPT Image 2.6, Nano Banana 2.1 and
   Seedance 2.5: say of each whether the interface serves it and
   under what name.
3. **Routing is data**: for each kind of job (a product alone; a
   product in a scene; people; food; an interior; a kept character
   across shots; words on the picture are never asked of a model;
   film from a still; film from words; a person speaking to
   camera) an ordered list of models, each with its reason and its
   source (a public ranking with its date, or "own test" with the
   run's date). The Media form takes the first whose model is
   served and whose price is fresh; a request may name a model.
   Fill the first table from the rankings in the research notes
   and mark every row "ranking, not yet our own test".
4. **The package's own rules hold** as for its other adapters:
   what goes out is the request sheet and no more; what comes back
   is stored through Files with its hash and marked as made; a
   refusal is the provider's own words under the port's code; a
   paid call that fails is recorded and never retried here.
5. **Stills before motion**: the film adapter accepts a first
   frame (and a last where the model takes one) by reference, so
   that a film can be made from a still that was approved first.
6. **A bench for blind tests**
   (`packages/media-gen/scripts/bench.ts`): given job sheets and a
   list of models it makes each (only behind the live flag),
   stores the files outside the repository under names that do not
   show the model, and writes one page that lays them side by side
   for a judge, with a separate key file. It prints the cost
   first and stops above a ceiling given as an option.
7. **The live proof** (`MARKETING_HIGGSFIELD_LIVE=1`, run by the
   lead): one picture on each of two models and one film of five
   seconds from a still, output outside the repository, the cost
   printed.

## Then report, do not build

What the provider's terms say, with address and date, about
training on what is sent, commercial use of what is made, and the
likeness of real people; how an account keeps its data out of
training; rate limits for an account that serves many clients.

## Out of scope

Any change outside `packages/media-gen/**`; the agents' tool for
asking for a generation; the packs; `HANDOVER.md`, `LEDGER.md`.
