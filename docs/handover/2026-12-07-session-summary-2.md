# Session summary: 6 to 7 December 2026

The second long session of the lead, from the owner's direction 49
to the handover to a new account. Read `CLAUDE.md`, then
`HANDOVER.md` ("HANDOVER TO A NEW ACCOUNT" first), then this.

## What the owner asked for

- **Direction 49** (`LEDGER.md` 4bd, 4be): the app was far from
  what he wants. Six phases, each finished and proved before the
  next: 1 onboarding, access and market study; 2 strategy, copy
  and plan; 3 generation (best model for each job, first shot
  right about nine times in ten); 4 professional finishing and a
  client preview app (approve, comment, or silence approves);
  5 publishing, a daily dashboard, a 72-hour learning loop;
  6 logos, websites, search work, and scale to fifty new clients
  a day. Best tools, cost no constraint; many sub-sessions.
- **4bf**: eight new agents (generation specialist, film editor,
  colourist, sound designer, compositor, quality reviewer, trend
  analyst, community manager): 26 in all.
- **4bh, 4bi**: the price is five times the whole cost of every
  paid interface used to deliver the work, in AED. The client
  sees counts and lengths by category, never a model or a tool.
  Search, website and other services are their own lines.
- **4bj**: one named business is the example client for every
  phase (its name and site stay out of the repository).
- **4bk**: build to the end without stopping for keys; keys are
  for proving.
- **4bl to 4bs** (the owner's review of Phase 1, all open): see
  `HANDOVER.md` and `docs/direction/2026-12-07-owner-direction-53`
  to `-57`.

## What was built and merged (each after the lead's full check)

- **Phase 1**: nine assessments, the agency's recommendation with
  three options and the client's choice; the site viewer; public
  figures through Meta, Google and a data provider behind one
  port; targets and `targets_project`; leaders in figures; the
  internal win plan; a client who gives only a website handled
  honestly ("not known" with who is asked); documents read in
  bounded parts; reviews that converge (blocking points and
  notes; the signer decides after two returns).
- **Phase 2**: tiers as priced plans; words and claims rules;
  growth from week one; a demonstration cost never prices a real
  client; costs recorded per agent run.
- **Phase 3**: Higgsfield, OpenAI, Google and ElevenLabs
  adapters; delivery profiles for every platform with a file
  checker; `media_make` (paid requests only for a signed plan,
  every attempt and redo kept).
- **Phase 4**: the edit suite; a finishing engine on Blender (a
  Resolve engine written from its document, not run on
  Resolve); the same film renders to the same file every time;
  `film_finish`; pictures exported through each platform's
  profile; the operator's console and the client's app in
  English and Arabic.
- **Phase 5**: connectors for Meta (publishing, comments, paid
  campaigns), TikTok, YouTube, Google Business Profile,
  LinkedIn, Snapchat, X, email and WhatsApp, each from its
  platform's pages, none run live; daily figures, each post read
  at 1, 24 and 72 hours and 7 days, judgements, alarms, learning
  notes; the dashboard and health screens; releases and the
  silence rule reaching the worker; a signed piece becomes a post.
- **Phase 6**: the brand kit (logos as true vectors); sign-up,
  orders, payment through a hosted page, invoices; a queue with
  vendor limits and budgets (load proof: fifty new clients a day
  beside two hundred needs six workers on assumed run times); one
  production host on PostgreSQL that joins every part; 24 agent
  tools; `packages/road`, one test walking a made-up client from
  sign-up to the next month's invoice with no model.
- Every catalogued document has something that starts it; the
  eight new packs were examined and corrected by strangers.

## What was proved with real models

The example client was run five times with the product's own
agents and no keys. The last run produced and signed the brief,
the dossier, nine assessments, the win plan and the
recommendation (48 agent runs, about 74 US dollars of model time,
measured by `tools/run-costs.mjs`). Each run found a fault that
was fixed: a self-serve brief refused; a reviewer never asked;
documents too long to read; a reviewer skipped by scope.

## What the owner refused, and why (open)

He read the last run and found: too little of the site read; the
social accounts in the site's footer not looked at; three leaders
where five were asked; questions the site already answered; a long
audit where a short commercial proposal was wanted; two platforms
only and no stories in the smallest option; no prices. He then
set: Arabic only on two grounds; nothing about agents, runs or
cost in front of a client; each option's total price shown; six
tick boxes at set-up instead of questions; monthly terms with a
reminder a week before the end; sign-up by mobile and email with a
code by email; an independent app with its own name, designed like
his MubinFlow repository, shown in MubinFlow as a tab. He also
asked to see the app's screens; that is still owed.

## How the lead worked (keep doing it)

- Workers are Sonnet sub-sessions, each on its own branch from a
  written brief in `docs/briefs/`. The lead merges a worker's
  branch only after running the full check itself in a fresh
  worktree; trivial conflicts (indexes, lockfile, generated
  files) the lead resolves, real ones go back to the worker.
- Owner directions go word for word into `docs/direction/` and as
  a decision into `LEDGER.md`; `HANDOVER.md` changes with every
  merge.
- Real-model runs on a client happen outside the repository; the
  owner gets the documents in chat; the repository stays public
  and holds no client's name, figure or secret.
- Faults found on the way, now guarded by tests: a test clock
  behind the real one; rendered tests skipped silently when the
  studio's assets were missing (the check now fetches them and
  prints the count); a build folder committed by mistake.

## Where the pull request stands

Pull request 2 (`claude/zen-fermi-i987q2` into `main`) was opened
at the handover; its quick check was running when the session
ended. Merge it once that check passes.
