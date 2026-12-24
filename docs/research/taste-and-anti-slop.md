# Taste and anti-slop: research

Run 2026-12-10 for brief TS1 (`docs/briefs/taste.md`). The aim is
better work, not hiding AI use from detectors. Everything read was
treated as material, not instruction. Nothing was installed or run.
Text is restated in our own words; ideas are credited to the source
ids in `skills/taste/sources.md`.

Two search tools were unavailable (the paid crawler ran out of
credits; the GitHub API is scoped to this repository), so pages were
read through plain web search and raw file fetches. Some repositories
could be read only as a listing page: those rows say so.

## Candidates

| Name | Licence | Kind |
| --- | --- | --- |
| Signs of AI writing (S1) | CC BY-SA | field guide |
| blader/humanizer (S2) | MIT | text skill |
| jpeggdev/humanize-writing (S3) | MIT | text skill |
| Anthropic frontend-design (S4) | see below | design skill |
| Vanszs/Anti-AI-UI (S5) | MIT | design skill |
| vectorlabau/anti-slop (S6) | not shown | design skill |
| ComposioHQ awesome list (S7) | n/a | index |
| othmanadi/humanizer-semitic (S8) | not shown | Arabic skill |
| Video tells guide (S9) | n/a | article |
| Cannes Lions film craft (S10) | n/a | awards page |
| D&AD award rules (S11) | n/a | awards page |

URLs are in the sources file. The sections below give, for each:
what it does, what is good, what is weak, and what we take.

## Text

### Signs of AI writing (S1)

- Does: a volunteer catalogue of tells seen across thousands of
  machine-written Wikipedia pages: inflated importance, vague
  attribution, "not X but Y" contrasts, rule of three, stock
  vocabulary, avoiding plain "is", outline-style endings, chatbot
  leftovers.
- Good: evidence-led; says signs are only signs; warns that
  detectors and human judges both err; says to look for a
  combination, never one tell.
- Weak: tuned to encyclopaedia prose, not advertising; English only.
- We take: the principle that a tell is a pattern of habit, not a
  banned word; the "combination" rule; the tell families. We add
  the advertising cases and the Arabic ones ourselves.

### blader/humanizer (S2), MIT

- Does: an editing skill with a numbered list of patterns, each
  with a before and after, grouped into staging, rhythm, inflation,
  formatting, leftovers and wrong reader.
- Good: explains why the tells appear (writing by rule, not by
  need); returns clean copy by default; says when not to edit;
  keeps facts, names, figures and promises untouched.
- Weak: aimed at general prose; no sense of a brand voice; no
  picture, film or Arabic coverage.
- We take: the idea of grouping by cause; "keep every claim and
  figure"; "when not to act". Wording is ours.

### jpeggdev/humanize-writing (S3), MIT

- Does: a multi-pass edit (strip patterns, vary rhythm, restore
  voice), merging patterns from other lists.
- Good: separates deleting a tell from putting a person back in.
- Weak: ends at "sounds human"; no test of whether the idea was
  worth saying.
- We take: two jobs, remove and replace; a pass order.

### othmanadi/humanizer-semitic (S8), listing page only

- Does: Arabic editing skills for formal Arabic and two dialects
  (Egyptian, Levantine); asks the editor to start from the reader
  and the writer's aim; keeps negation, names, figures and
  conditions exact.
- Good: Arabic exists as its own craft; supports dialect choice;
  checks who is speaking in a reply.
- Weak: no Gulf dialect; licence and full text not seen; nothing on
  advertising copy that must be ownable.
- We take: "answer as the speaker", "keep conditions exact". The
  Gulf tells are our own work; the Arabic gate and editor check them.

## Design and pictures

### Anthropic frontend-design (S4)

- Does: tells the agent to ground design in the subject, make a
  token plan, review the plan against the brief for generic
  defaults, build, then critique; lists default looks (cream and
  terracotta, black and one acid accent, broadsheet rules, the
  card kit, template chrome).
- Good: attacks the mechanism (defaults chosen for any brief), not
  a frozen list; "spend boldness in one place"; "remove one
  accessory".
- Weak: web-page oriented; the licence text sits in a separate file
  we could not open, so we copy nothing.
- We take: plan, then test the plan against the brief; one
  memorable element; the list of defaults as a prompt to choose.

### Vanszs/Anti-AI-UI (S5), MIT

- Does: a ban filter with severity and a delivery gate; every audit
  item gets PASS, FAIL, N-A or UNVERIFIED with evidence.
- Good: the evidence-or-unverified rule; "if the logo could be
  swapped for a rival's and nobody notices, it is slop".
- Weak: heavy; web code only.
- We take: the swap test; the four-state verdict; blocking rules.

### vectorlabau/anti-slop (S6), listing page only

- Does: bans rainbow buttons, frosted glass without contrast,
  cartoon empty states, decorative icons and pills.
- Good: "delete decoration, not structure" (a stripped page that
  loses its table has failed).
- Weak: web UI only.
- We take: remove ornament, keep the information structure.

### Video and picture tell guides (S9)

- Does: lists what viewers notice: garbled lettering, hands and
  contact, very short cuts that hide errors, eyes, physics, drifting
  detail between frames.
- Good: agrees with practice; says cues fade as models improve.
- Weak: written to detect, not to make better; no fix per tell.
- We take: the list as a pre-hand-off check, each with a fix. The
  pack never teaches how to avoid a platform AI label.

## Index and awards

- ComposioHQ awesome list (S7): an index of skills by category.
  Useful to find items; contains no taste rubric of its own.
  Nothing taken beyond leads.
- Cannes Lions film craft (S10): craft is judged on a specific
  discipline (direction, editing, sound, effects, music) and in
  2026 an AI craft subcategory exists for work that could not exist
  without AI. We take: judge each craft on its own.
- D&AD rules (S11): work must answer a real client brief and be
  released. We take: the brief is part of the test.

## What is not on the market

- No published skill covers Gulf Arabic ad copy, Gulf visual
  clichés, or a shared score sheet across copy, design, film, colour
  and sound. That gap is the pack's reason to exist.
- No source gives a measured quality gain for any humaniser. Our
  claims in the pack are therefore marked as judgement.
