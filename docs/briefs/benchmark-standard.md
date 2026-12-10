ROLE: WORKER

# BM6: the minimum standard from the 25 reference accounts

## Why

The owner set 25 Instagram accounts as the minimum standard (LEDGER
4cp) and will not launch until the lead confirms the app can generate
every kind of media in them (4cq). Five units studied all 827 pieces
(`docs/benchmarks/`). Turn that into one standard and one gap list
the build can work from.

## Read

`docs/briefs/benchmarks.md`, LEDGER 4cp to 4cw, the five unit
summaries (`bm1-summary.md`, `tech-cars-venues-travel-summary.md`,
`bm3-summary.md`, `bm4-summary.md`, `bm5-summary.md`), the 25 account
files, and the piece records (`<handle>-pieces*.md`). Use the raw
answers in `raw/` only to settle a doubt. Then `skills/taste/` and
the packs of the agents you name.

## Write

1. `docs/benchmarks/standard.md`: the minimum standard, by media type
   (picture, carousel, short reel, 30-60 s film, talking head, motion
   graphics, Arabic type, sound and music, captions). For each: the
   measured norm across the 827 pieces (with counts: for example edit
   pace, hook types, share with Arabic type, share with voice-over,
   music use), the best-in-set examples (links), and the bar the app
   must meet.
2. `docs/benchmarks/capability-gaps.md`: one deduplicated list of
   every capability the accounts need, each with: the accounts and
   piece links that need it, the agent and tool that would make it,
   the verdict (Can today, Close, Gap) reconciled across units, what
   closes it, and the proof test that would confirm it (what to
   generate, at what length and resolution, the pass bar, and an
   estimated API cost from `skills/gemini/prices-and-quotas.md` and
   the generation packs). Order by how many pieces depend on it.
   People are AI characters (4cq); named real people, licensed
   footage and the client's real product inputs are listed apart.
3. `docs/benchmarks/launch-gate.md`: the proof tests in run order,
   the total estimated cost, and what "confirmed" means for each.
   Nothing is generated in this unit.
4. Add the standard to `skills/taste/benchmark.md` as a short section
   linking `docs/benchmarks/standard.md`, and add 10 eval items to
   `evals/taste/questions.md` drawn from the standard.

## Rules and checks

No generation, no paid calls. Lines at most 80 characters, files
under about 300 lines (split). `node tools/check-lines.mjs`,
`node tools/validate-pack.mjs skills/taste`, `node tools/check-org.mjs`.
Branch in your kickoff message; push only there; no pull request. 90
minutes. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message: the top 10 gaps, the proof-test total cost, and files.
