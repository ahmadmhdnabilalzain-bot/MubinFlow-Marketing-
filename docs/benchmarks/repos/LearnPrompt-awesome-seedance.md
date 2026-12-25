# LearnPrompt/awesome-seedance

Read: 2026-12-11, by unit RP1. Source: the repository on GitHub
(README, licence, data files, templates, the production-workflow skill
and its references). No script was run and no package installed.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## What it is

A public library of Seedance 2.5 and 2.0 prompts. It lists 1,152 cases
traced to their original posts, 494 re-runs on other models, 27 prompt
templates and 87 installable video skills. The case data is synced
daily from goodcase.ai, a site run by the same author.

## Who made it

The GitHub user LearnPrompt, a single owner account. The site behind
the data (goodcase.ai) is the owner's own product, and the README
links to it throughout with tracking tags.

## Numbers

- Stars: 2,824 (read 2026-12-11). Forks: 416.
- Last commit: 2026-12-11 (a data sync). Created: 2026-08-26.
- Licence: MIT for code; the curation is under CC BY 4.0.

## Licence: what we may reuse

- Code is MIT: ideas and code may be reused with the notice kept.
- The curated text and data carry CC BY 4.0: ideas may be reused, and
  any copied wording needs credit.
- Each case prompt belongs to its original poster, not to this list.
  We copy none.
- Verdict on reuse: **ideas only**. We write our own words. If a small
  checker idea is ever built, it is rebuilt from the description here.

## What it does well

- **Source checking.** Each case links to the original post, and the
  README says how many were checked. Few lists do this.
- **Re-runs with a score.** A case's original prompt is re-run on other
  models and scored. A skill is marked "Stable" only when at least three
  of its example cases were re-run and 80 per cent or more scored 70 or
  higher. The README says plainly that this does not promise new
  content will be as stable. As of the read date, 50 of 121 skills on
  the site were Stable.
- **Templates with a fixed shape.** Each of the 27 templates has a use
  line, guidance, a structure, and a pitfalls list, each pitfall tied to
  a count from the corpus.
- **A production skill with states.** It separates planned,
  assets-ready, submitted, generated and reviewed, and never calls an
  unrun storyboard a finished video.
- **A review rubric.** Seven dimensions, each marked 0, 1 or 2 with a
  timestamp for every failure and one bounded repair.

## The method it teaches

1. Cut the clip into touching timed segments that add up to the stated
   length; one visible action per segment; sound line inside it.
2. Fixed block first (people, wardrobe, props, place), stated once;
   a negative-list block after the timeline.
3. Hand the state over between segments: opening state, main event,
   ending state, then "same team, same gear, no cut".
4. Name each reference with a stable token, list what it gives and what
   it must not give.
5. Two-stage storyboard: an image model makes a numbered sheet, the sheet
   becomes a reference for the video prompt.
6. Fix the subject side, camera side and contact point across a cut, and
   check every storyboard panel against the written entry and exit
   states before spending on video.
7. Review the real video, not the prompt; change one input per retry;
   keep the unedited model output and record hashes when trimmed.

## New against our pack

Compared with `prompt-method.md`, `prompt-method-2.md`,
`film-prompt-anatomy.md`, `reference-roles.md` and the `makers-*` files:

- Beats with end states: rules 2.6 and 4.6 already say it. No gap.
- Inherit and do-not-inherit: `reference-roles.md` has it. No gap.
- **New:** segments must sum to the stated length. A declared length
  with a shorter list makes the last beat stretch. We state no such rule.
- **Conflict:** rule 4.7 says repeat identity words per shot; this list
  says restating wardrobe every beat triggers mutation, so state it once
  plus one whole-clip line. Both are readings, neither a controlled test.
- **New:** text-only timing resolves to about 0.5 s; finer numbers add
  noise. We state no floor.
- **New:** fix the subject side, camera side and contact point across a
  cut (a door, an object handover).
- **New:** compare each storyboard panel to the written entry and exit
  states before any video spend. We only partly cover this.
- **New:** a re-run score for a recipe (the Stable rule above). We have
  none.
- **New:** a review grid scored 0, 1 or 2 with a timestamp per failure.
  We have a fault catalogue, not a score.
- **New:** keep the unedited model output and record its hash when a
  trim is applied.

## What is wrong or unproven

- The scores come from the site's own judging; the method of scoring is
  not published in the repository, so we cannot check it.
- Counts such as "63 of 207 cases use timed segments" describe what
  people post, which is not the same as what works. The README admits
  the Stable label covers re-runs of old prompts only.
- The repeat-versus-state-once point is a corpus reading, not a
  controlled test. Our own rows (HA01) point the other way for one
  model; both stay open until tested on our side.
- Heavy affiliate and sponsor links: the data file for sponsors carries
  referral codes (the file says the README must mark them). Treat the
  listings of API vendors as paid placement.
- The Chinese and Japanese pages are generated from the same data; no
  extra evidence.
- Seedance dialogue guidance is about speaker tags and language
  declarations. It is not tested for Arabic.

## Verdict: adapt

- **Adapt** the pitfall style: each rule in our method gets its count or
  row, and a "what it costs if skipped" line. Place: `prompt-method-2.md`
  and the evidence file.
- **Adapt** the 0/1/2 review grid with timestamps into the shot check in
  `skills/generation-specialist/checklists/` (a pack edit for the lead,
  not for this unit).
- **Adapt** the "sums to the stated length" and "text-only timing floor"
  rules as two lines in `film-prompt-anatomy.md`, marked unproven until
  we test.
- **Adapt** the state words (planned, assets-ready, submitted,
  generated, reviewed) for our client workflow records.
- **Skip** the case list itself and the retest scores: not ours to
  copy, and not checkable.
