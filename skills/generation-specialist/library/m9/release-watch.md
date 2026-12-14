# Release watch: a dated routine for models, prices and shutdowns

Verified: 2026-12-14

When you need X, read from the line of Y:
- Is a model or route in the plan still alive: "The routine".
- What changed in the week: "The table read on 2026-12-14".
- Which files to refresh: "Run the script".
- Which watch for which brief: "## Choosing".

## What it is

Models are renamed, re-priced and shut down on the vendor's date, and
requests may reroute without warning. A plan built on a name that was
retired breaks mid-job or bills a different model. The watch is a short
routine and a table with dates, so the plan names only live things.

## The routine

Rule: before a plan is confirmed, and at the start of each week while a
job runs, read the vendor's own changelog or release-notes page for each
maker in the plan, copy each dated change that touches a model, price or
limit in the plan into the watch table with the day it was read, and
compare against the pack's files.
Start: the vendor pages first (the Gemini API release notes, the
ElevenLabs changelog, the Higgsfield blog and model pages); a reseller
or a blog second and marked as such [S10837] [S10839] [S10838].
Depart when: the job is a single still on one model that was read
today (the routine is a day old by construction).
Trap: reading a changelog's headline and not the date; a "deprecated"
model may route to another at another price from a stated day, and the
route changes the cost and the look [S10837]. Trap: trusting the
pack's own "Verified" date as the vendor's date; it is when the pack
was read, not when the fact changed.

## The table read on 2026-12-14

Each row: fact, vendor's date, source, pack file that holds it.
- Nano Banana 3 (`gemini-nano-banana-3`) generally available on the
  paid tier, no free tier; `gemini-nano-banana-2.1` stays available, no
  shutdown date announced; released 2026-12-08 [S10837]. Held in the
  pack's Gemini picture files.
- `gemini-omni-1.1-flash` deprecated; from 2026-12-10 requests route to
  `gemini-omni-1.2-flash` at that model's rates [S10837]. Held: the pack
  names only the 1.2 string.
- `gemini-4-argon` deprecated; from 2026-12-15 requests route to
  `gemini-4-carbon` at its rates [S10837]. Held in the Gemini platform
  map.
- `lyria-realtime-exp` shuts down 2026-12-15, no reroute; calls fail
  [S10837]. Held in the Gemini music files.
- Gemini 4 caching: from 2027-01-12 cache writes cost 1.25 times the
  base input rate, reads 0.05 times, minimum 5-minute lifetime [S10837].
  Not a generation cost today; not held.
- ElevenLabs: `music_v1` removed 2027-01-31 and `eleven_text_to_sound_v2`
  removed 2027-03-01 [S10839]. Held: always set the model string.
- Higgsfield blog (read 2026-12-14): posts dated 2026-12-07 to 2026-12-12
  on HappyWan, Nano Banana 3 and guides; no price table on the blog
  page; read the model page for the price on the day [S10838].
- Luma credit table (a route outside the agency's, see
  `tools-outside-the-route.md`): per-second credit prices by model and
  resolution; Plus USD 30 a month with commercial use [S10840].

## Run the script

`scripts/release-watch.mjs <dir> <today> <days>` lists every file whose
oldest "Verified:" line is older than the days given. Ran here on
2026-12-14 over `skills/`: 2,139 files carry a Verified line; 1,006 are
older than 3 days, 450 older than 7 days, none older than 14. The
maker files read on 2026-12-10 (Gemini, ElevenLabs, Higgsfield) are 4
days old; `media-generation` files read on 2026-12-06 are 8 days old.
Rule: a plan reads a maker file only if the script does not list it at
the plan's age limit (7 days for a paid run, 30 for a method file).
The script does not read a vendor's page: it only measures the pack's
own age. The reading of the vendor stays a person's or an agent's job.

## Choosing

- Fits: any plan with paid runs; a series that runs for weeks; a bulk
  programme; a plan that names a model string in its adapter.
- Does not fit: a quick client note that names no model; use the
  plan's own estimate step.
- Near alternative: a vendor's email or push notice: not for a plan, as
  nobody reads it on the day; the routine reads the page.
- Near alternative: trust the model-family file: fast, but its date
  is the pack's and may be a week old; use for method, not for strings.
- The dates and rows here are facts read today; the routine is the
  pack's practice, not a standard.
