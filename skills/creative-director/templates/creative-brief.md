# Template: creative-brief

One brief per asset or campaign. One page of prose, two for a
campaign; the tables are not counted. There is
no sign-off step; run the
[pre-handoff checklist](../checklists/pre-handoff.md) before sending.
The copywriter and graphic designer read it. Each field line says what
a senior fills in. Copy the block, fill every field, and write "Not
known:" and how it will be found where a fact is missing.

```
# Creative brief (`creative-brief`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Status: draft | superseded
- Built from: `brand-guidelines` v<n>, `marketing-strategy` v<n>,
  `content-pillars` v<n>, `work-request` v<n>, `research-dossier` v<n>

## Reference
Name: the campaign or asset name.
Assets: what is being made, in one line.
Makers: the agents addressed.
Business owner: the client's person who owns the goal, name and role.
Approver: the client's person who approves the work, name and role.
Round dates: due date per round, YYYY-MM-DD.

## Objective
Metric: the business metric from the strategy.
Target: a number with its unit, not an adjective.
Brief goal: what this brief must deliver, as a number.
Viewer action: the one thing a viewer does next, as a verb phrase.

## Audience
One paragraph: situation, language, platform habits; one real customer
quote.
Awareness: unaware | problem | solution | product | most aware, then the
evidence for the call, marked as seen or assumed.

## Tension and insight
"I want X, but Y", then the human truth under it.

## Proposition
One sentence of at most 20 words, then the single proof.

## Attention case

The case is written once, here; every other document points to it. At
least three different routes in short form, the choice and why, and the
full case of the chosen route only. A generality fails the review; no
route promises reach.

### Route <n>: <name>

- Hook, in full: the hook in each language of the piece (en, ar).
- Stops because: who stops, in a line.

(Repeat for at least three routes.)

- Chosen: the route, and why it beats the others on the four gates of
  the idea-evaluation framework.

### The case of the chosen route

- Hook, in full: the hook in each language of the piece (en, ar), as the viewer
  meets it.
- Who stops, and why: who, named; it opens a tension, question, surprise, stake
  or use: which, named.
- Why they stay: what holds them to the end. They take away: the one thing
  remembered.
- Share: the reason to send it on, or "none: <why>". Save: ... Comment: ... (at
  least one is a stated reason; a bare "none" is refused.)
- Idea from: the finding (artifact, version, where; it is in Built from).
  Competitors post: what the named ones post. This is not: that.
- Pattern: one from the copywriter's hook list (its hooks file).
  Brand asset: the guidelines' asset that
  makes it this client's.
- Claims and their proof: each claim the hook makes (a figure with a percent or
  currency, a superlative, a guarantee, scarcity or a deadline, certified,
  licensed, approved, number one) and the signed document or client file that
  supports it.


## Supporting messages and proof points
| Message | Proof |
|---|---|
One row per message that supports the proposition, at most four. Proof: the
document, figure or demonstration that backs it, with its date.

## Tone and voice
Traits: three, each as "is, is not".
Sample line: one line in the voice.
Language: one of Arabic, English, both.
Language mix: how the languages split, if both.

## Deliverables
Each asset is one row of two tables that share the asset id.
| Asset id | Type | Platform | Placement | Ratio | Seconds |
|---|---|---|---|---|---|
| Asset id | Language | Count | Owner | Due |
|---|---|---|---|---|
Asset id: the creative id from the measurement naming rule. Type: one
of img, vid, car, doc. Platform and placement: every place it runs, sizes
from `platform-specs`; one asset id covers all of them, never one id
per platform. Ratio: every ratio it must survive, from 1x1, 4x5, 9x16
and 16x9, separated by commas. Seconds: the shortest
and longest length, as "15 to 30"; a still has "none". Count: a number.
Owner: an agent id. Due: YYYY-MM-DD.

## Required people, products, locations and footage
| Kind | Item | Who holds it |
|---|---|---|
Kind: person, product, location or footage. Item: exactly what is
needed. Who holds it: the client, the agency, or "to be found" with the
date it must be found by. Consent and licence are the rights record's.

## Claim sources and legal limits
| Claim | Source | Limit |
|---|---|---|
One row per claim the work will make. Source: the document and its date.
Limit: the legal or policy rule, the qualifier it needs, and who
approves; the copywriter's claims log picks each row up.

## Mandatories
Logo version, legal lines, disclaimers, approval lines, each with the
rule or instruction it comes from.

## No-gos
Words, imagery, claims, symbols, rights and cultural limits.

## Calendar
Launch date, Ramadan or National Day overlaps (dates from the
uae-market pack), approval and publish dates, all YYYY-MM-DD.

## References
On brief: three bullets, each with a one-line reason.
Anti-references: two bullets, each with a one-line reason.

## Success
Primary metric: the metric and target.
Guardrail: the metric that must not worsen.
Review criteria: from brief fit, hierarchy, legibility, craft, voice,
distinctiveness, risk.

## Sign-off path
Who signs off in what order; where client approval is needed (who, by
when).

## Budget and production notes
What the client supplies (photographs, footage) and what is generated
(no shoot by us, no stock); the cap in AED.

## Open items
| Item | Owner | Due |
|---|---|---|
Questions, dependencies and risks; owner an agent id; due YYYY-MM-DD.

## Hand-off
| To | What they do next | By |
|---|---|---|
`copywriter`, `graphic-designer`, `generation-specialist`,
`film-producer`, `film-editor`, `sound-designer`,
`social-media-manager` (video brief): what each does next; YYYY-MM-DD.
```

## Seasonal variant (Ramadan and Eid)

For a season brief add this block to the brief and name it
"Ramadan 20XX" in the Reference field. Same artifact id. A blank
field means the brief is not ready to send.

Season block:

- Role of the month: gather | give | reflect | prepare, one word.
- Idea locked on: YYYY-MM-DD, by the end of November.
- Proposition: under 20 words; passes remove-the-month test, yes/no.
- Phase plan: for each of the five phases, tone, hero asset, slot time.
- Eid switch: owner (the client's user who releases), staged versions,
  release rule.
- Sound plan: music yes/no per phase, licence status per track.
- Food and drink rule: slot times, what may be shown by day.
- Giving: charity name and licence, consent record, credit line.
- Offer rules: price, end date, any price-cap check.
- Arabic, where the client chose it: written by copywriter, checked by
  arabic-editor, date.
- Dates used: estimates quoted from calendar-moving, retrieved date.
- Last year's lessons: keep, change, drop, with the reason.
