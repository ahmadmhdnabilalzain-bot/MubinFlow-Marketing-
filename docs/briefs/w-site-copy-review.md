ROLE: WORKER

# Brief: copywriter, Arabic editor and Gulf reader review site-v3

Branch `claude/w-site-copy-review`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 90 minutes. No paid calls.

## Why

The site-v3 home page (mubinflow.ae, English and Arabic) is being
built by the web developer alone. Our own process
(`org/artifacts.json`: `copy-deliverable`) has the copywriter write
web copy, the Arabic editor review it, and the creative director sign
it off. This brings those roles in, without stopping the build.

## What to read

Fetch branch `claude/site-v3`. The page: `site-v3/index.html`,
`site-v3/ar/index.html`, `site-v3/src/source.js`, `site-v3/CONCEPT.md`,
`site-v3/PICTURES.md` (its business read), and the client intake
`docs/briefs/site-v3-client/` (the only source of client facts).
The decisions in `docs/briefs/site-v3.md` ("Decisions already made")
bind: eight-product family, Insurance Brokers and Marketing live, the
rest "Coming soon", no "smartest" line, no HR product, Arabic a real
Arabic page, not a mirror. The hero picture is R1 (product screens,
"you approve every piece"); see `LEDGER.md` 4kd. Insurance Brokers
may not be called AI-driven until the owner says so.

## Done when

Run three in-session subagents in order, each set up as that agent
only (`agents/<role>/agent.md` and the packs it names, starting with
`industry-playbooks/know-the-business.md`), each given the page, the
intake and the previous role's file:

1. `copywriter`: the English copy, section by section: what works,
   what to change, and the exact new text for every change (headline,
   sub-line, buttons, product lines, section heads, footer). Facts only
   from the intake. Within the site-v3 decisions.
2. `arabic-editor`: the Arabic page as Arabic (not a translation
   check only): grammar, register for UAE business owners, numerals,
   terms, line length on a phone, RTL issues; exact new text for each
   change; and the Arabic for every English change in step 1.
3. `gulf-reader`: the page read by a UAE business owner: what lands,
   what jars, any cliché or cultural miss; exact fixes.

Write one file, `docs/reviews/site-v3-copy-review.md`, with three
sections (one per role) and at the end a single table-free list of
every change as "file, where, old text, new text", English then
Arabic, that the web developer can apply as is. Do not edit the page.

## Scope

In: that one file. Out: everything else, `site-v3/` included.

## Decisions made

- UAE only. No claim of compliance, certification or regulator
  acceptance. British spelling in English. No client figures beyond
  the intake. Lines at most 80 characters (Arabic lines too).

## Checks to run

`node tools/check-lines.mjs`.

## Report

The ten most important changes in one line each, and the commit.
Push to your branch only; open no pull request.
