ROLE: WORKER

# Brief: five landing-page concepts, five pictures

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-landing-concepts`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 2 hours.

## Goal

The owner is testing the team's creativity (LEDGER 4ku): "i need new
concepts. it doesnt have to follow what i shared", "otherwise i cant
test the creativity", "concepts have to be totally different from
each other". Make five new concepts for the landing page of
mubinflow.ae and one picture for each, then have the creative
director rank them.

## The business (read before any idea)

MubinFlow, made by QuotesDone Technologies, Dubai: a family of
business systems, one per UAE sector. Live: Marketing (smart agents
make social posts, ads, logos, websites and search content; the
client approves every piece before use) and Insurance Brokers
(clients, renewals, quotes from several insurers, premiums,
commissions, claims). Six more sectors are coming. Visitors: owners
and managers of UAE businesses, often on a phone, in Arabic or
English. Wanted reaction: "this company is highly capable and we
want to work with them". Approved words: the site-v3 copy review
(`docs/reviews/site-v3-copy-review.md`) and LEDGER 4kj, 4kl.

## Rules

1. The concepts come from the creative director's pack, not from you
   or the lead (LEDGER 4ka): run an in-session Sonnet subagent set up
   from `agents/creative-director/agent.md` and its skills, with the
   concept route method in its pack.
2. Five concepts, totally different from each other: each pair must
   differ in central idea, device, world, medium (for example
   photograph, 3D render, illustration, typography, collage), palette,
   light and composition. None may follow the owner's pictures in
   `docs/references/owner-heroes/` or the earlier D set (dark glass,
   yellow threads, ribbons, floating cards are all taken).
3. Hard rules: no "AI" in any language; no compliance,
   certification, regulator or "ready" claims; no real names, no
   flags; UAE only; Arabic, if any, in Modern Standard Arabic. Any
   words inside a picture are real and short, listed in the prompt
   letter by letter; no grey placeholder bars standing in for text.
   Each picture leaves room for a live headline (the page sets the
   headline in code).
4. Distinctness check: the creative director (Gemini 4 Carbon,
   `tools/gemini-review.mjs`, `NODE_USE_ENV_PROXY=1`) reads the five
   written concepts and names, for every pair, what makes them
   different. Any pair that shares an idea or a look is rewritten
   before any picture call.
5. The generation specialist (a subagent from its agent.md and
   skills) reviews every prompt; loop until it approves (4kf).
6. Five Nano Banana 3 calls through mf-gemini-relay, one per concept,
   2K, 16:9. No redo. No GPU, no Blender.
7. QA: a quality-reviewer subagent checks every word is spelled right
   and the headline room is clear.
8. Ranking: `--kit picture` with `--refs` set to the owner's four
   pictures and `owner-r1.jpg` (these judge finish only, never
   style). The creative director ranks the five, gives each its
   premium verdict and approves one if any passes. If none passes,
   say so; do not loop.

## Spend

The site's cap is 5 USD of the Google prepay; about 1.18 USD is left.
This unit may spend up to 1.00 USD: five pictures (about 0.35) and
the Gemini reviews. Log every call in `lab/landing-concepts/SPEND.md`.

## Files

Everything in `lab/landing-concepts/`: `CONCEPTS.md` (the five, each
with idea, device, world, medium, palette, light, composition, and
its prompt verbatim), the distinctness check, the prompt reviews, the
five pictures (`c1.jpg` to `c5.jpg`, JPEG, under 600 KB each), the QA,
the ranking. Nothing else changes.

## Checks

`node tools/check-lines.mjs`.

## Report

The five picture paths with one line each, the distinctness check,
the ranking and verdicts, the winner if any, every cost line.
