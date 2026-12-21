ROLE: WORKER

# W-CARDS-2: Nano Banana first-screen pictures for the cards

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner has five concept cards for mubinflow.ae (card path stage 1,
rule 4yg) in `jobs/mubinflow-ae-site/docs/concept-cards.json` on branch
`claude/w-cards-1` (`shown` lists the five ids; `kept` holds each card
with its slots filled). The owner wants a picture of each card's first
screen now. Rule 4yh (owner): "nano banana step is a must": every
preview is made by Nano Banana as one designed first screen (scene,
layout and text), with the client's real logo file and real screens
passed as references; code never composes the preview; a reader checks
the facts (names, licence, year, actions, Arabic) against the order's
records; one remake with the corrections spelled out, then held if
still wrong. The owner is waiting: build the smallest correct path.

## Goal

1. Reuse the existing preview code (tools/lib/preview-run.mjs,
   preview-prompt.mjs, preview-image.mjs, preview-facts.mjs,
   preview-screens.mjs, the fal Nano Banana edit route the
   concept-preview step uses). Add `tools/lib/card-preview.mjs`: a card
   becomes a Nano Banana prompt built by code from its fields
   (`firstScreen`, `headline`, `lead`, `look`, `motion`), with the
   wordmark file and the real screen files the card names as
   references; desktop 16:9, English only in the picture (4qg: no
   Arabic glyphs drawn), no lettering invented beyond the card's
   headline, lead, the two product names, the two actions and the
   footer lines from the order's records.
2. The fact reader on each picture (reuse preview-facts / the existing
   sight check): names spelled exactly, actions exact, no prices, no
   "AI" emphasis, licence and year exact if shown, no rival named. One
   remake with the faults spelled out; still wrong: held with reasons.
3. A `cards-preview` command in tools/visual-flow.mjs with
   `--preflight` (estimate, free) and `--rehearse` (stand-ins, USD 0),
   and `--paid --job-number`. Output per card:
   `jobs/mubinflow-ae-site/docs/card-preview/<id>/` holding
   prompt.txt, preview.png and check.json,
   and a summary json.
4. Tests with recorded stand-ins (4sm): prompt built from the card,
   references attached, reader refusal and one remake, hold.
5. Also (owner rule 4yi): the card word cap in gate-rules-card.mjs
   (190 words) stops being a drop: record and warn only; test.

No paid call: the lead runs the paid command. Narrow tests only (the
files you touch); do not run the whole tools suite.

## Out of scope

LEDGER.md, HANDOVER.md, apps/web, the old concept path's files except
reading them, jobs/** except reading.

## Branch and report

Branch `claude/w-cards-2` from `origin/claude/w-cards-1`. Push there
only; no pull request. Time limit 45 minutes. Report by send_message to
the lead session `session_01VEtrwk35GCShxK7z6Jiygu`: files, tests, the
preflight estimate and the exact paid command.
