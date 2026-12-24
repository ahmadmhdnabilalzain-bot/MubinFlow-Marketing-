# Researching a claim before it is written

Verified: 2026-12-06

Use it whenever a draft needs a fact the client did not hand you with
its proof, or a fact you cannot check by reading the client's own
document. Skip it for a claim sitting in an approved client document you
have opened and dated; log it and move on. The claims log is in
[specificity and claims](specificity-proof-claims.md); this file is how
the evidence in that log is found.

## 1. Primary before summary

A summary is somebody else's reading. Walk every figure or statement back
to the page, document or recording where it first appeared.

1. Rank what you hold: (a) the primary record: the law, the regulator's
   or authority's page, the standard, the original study, the client's
   own contract, test report, invoice or licence, the product itself or a
   current demonstration; (b) reputable secondary reporting; (c) reposts,
   summaries, forum answers, vendor blogs and AI answers.
2. Use (c) only to find (a). Open (a) and read the sentence. Done when
   you can quote or point to the passage, figure or demonstration.
3. Where no primary exists, say so in the log, use a named secondary
   source, and look for a second one. A key element is checked against
   more than one named source unless one is the only relevant source
   [S82].
4. Note the interests of the source. A supplier's page about its own
   product is evidence of what the supplier says, not of how it performs
   [S82]. The decision then goes to the client's approver (section 5).

## 2. Fact, opinion, prediction, marketing language

Sort every sentence before it goes in the draft. Each type is handled
differently.

- **Fact**: can be checked against a record. Needs its source and date.
- **Opinion**: a view held by someone. Attribute it ("our roaster calls
  it smooth") or drop it; never state it in the brand's voice as fact.
- **Prediction**: a statement about the future. Name who predicts and
  when; a forecast in the client's voice reads as a promise, so it goes
  to the client's approver.
- **Marketing language**: "leading", "premium", "world-class". It has no
  record to check; replace it with the fact behind it
  ([specificity](specificity-proof-claims.md)) or cut it.

Test: ask "what record would show this wrong?" If none exists, it is
opinion or marketing language, whatever the sentence sounds like.

## 3. Confirm the five things that go wrong

- **Dates**: separate the date a rule was published, announced and takes
  effect; a price's valid-from and valid-to; a figure's period. Write the
  one the reader needs.
- **Figures**: unit, period, base, geography and rounding. "40 per cent
  more bookings" needs more than what, over when, compared with what.
- **Names**: spell people, products and companies as their owners do, in
  Latin and in Arabic; titles as held today; the legal name apart from
  the trading name.
- **Capabilities**: a feature exists only when approved material or a
  live demonstration on the current version shows it, for this plan and
  this region. A launch announcement is not a demonstration.
- **Prices**: currency, whether value added tax is included, the dates
  it is valid, what is excluded; read the live price on the day of
  release, not a screenshot.

## 4. Contradictory and outdated sources

- A newer primary source beats an older one. An undated source is
  treated as outdated until a dated one agrees.
- Two primary sources that disagree: do not average or choose. Log both,
  mark the claim "uncertain", and ask the owner of the record.
- A secondary source that disagrees with a primary one is wrong until
  shown otherwise.
- Re-read before release: offers and prices within 24 hours, rates and
  rules within 7 days and again on the day for tax and legal wording,
  a capability against the current version, a statistic that is more
  than 24 months old in a fast-moving category [judgment].
- A figure that was true when the client wrote it can be false now (an
  FAQ page naming a delivery time operations has since changed). The
  client's older page is a source of the claim, not proof of it.

## 5. What goes to the client's approver

Send the claim to the Account Manager for the client's approver, and tell
the Creative Director, when it:

- promises a result, a guarantee, a financial outcome, a health or safety
  effect, or legal compliance, or sits in a regulated sector;
- compares with a rival (we never name one), quotes a person, or uses a
  testimonial;
- rests on one person's say-so, or on two primary records that disagree;
- is a prediction in the client's voice;
- the client insists on without proof (log it as "client instructs").

Write the question so one reply settles it: the claim as drafted, what you
hold, what you need, by when, and what happens to the draft if no answer
comes (the claim is removed, never shipped on silence).

## Worked example (Daleel Home Care)

Draft line: "Same-day arrival, every day." Sources found: the sales deck
(secondary, undated), the dispatcher's note (primary, today), the old FAQ
(primary but undated).

- Deck and FAQ say same-day; the dispatcher says same-day only for calls
  before 14:00 and not on the weekly rest day.
- The newer, dated record wins. The deck is a pointer, not proof.
- Claim as supportable: "Call before 2 pm, any day but the weekly rest
  day, for same-day arrival", with the dispatcher's cut-off logged and dated.
- Capacity risk: the offer ties to what operations can deliver; ask Mariam
  (dispatcher) to confirm the cut-off in writing. Decision: qualify, then
  ask for approval. Never run the original line.

## Failure modes

- Quoting the secondary source because it was easy to open.
- Treating the client's website as proof of the client's claim.
- A claim confirmed once and reused months later. Detect: no date in the
  log, or a date older than the re-read window above.
- Sorting by how certain the sentence sounds. Detect: no "what record
  would show this wrong?" answer.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Method: stale-claim sweep, run 2026-12-14
Each log row has a type and a check date. A short `node` script compares
the age of each row with a maximum age by type and prints those to
re-check. Maximum ages used, as working figures `[judgment]`: price 1
day, rule 7 days, capability 30 days, figure 90 days, name 180 days.
Run today on four invented rows it printed: the price checked two days
ago RE-CHECK (age 2 over 1), the rule checked 42 days ago RE-CHECK, the
figure at 74 days ok, the name at 104 days ok. Rule: any RE-CHECK row
blocks release until re-read from the primary; shorten the ages for a
regulated client.

## Platform wording on improbable results, read 2026-12-14
Google's Misrepresentation policy bars claims that "entice the user with
an improbable result (even if this result is possible) as the likely
outcome" [S14114]. So a claim can be true for the best customer and
still unfit to print as the expected result. Write the typical figure
and its basis ([typical figure script](
../scripts/typical-figure.mjs)), and label the best case as a best case.

## Decision rules
1. Primary source or labelled secondary; never a repost.
2. Every claim has a type, a check date, a source URL or document id,
   and an approver.
3. A claim older than its maximum age is re-read, not re-dated.
4. A best case is never the headline.
5. Opinion is attributed or cut; prediction is the approver's call.
6. A contested figure prints neither version until settled.

## Traps
- Re-dating a claim without re-reading the page.
- Citing the vendor's page for how a product performs.
- A launch announcement taken as proof a feature exists in the UAE.
- A price from a screenshot.
- Using an AI answer as the source.

## Choosing
- Client document, opened and dated: fits the client's own facts; it
  does not prove an outside fact (a law, a competitor).
- Regulator or authority page: fits rules, licences and standards;
  secondary law summaries are leads, not proof.
- Live demonstration: fits product capability; a recorded demo of an
  old version is not.
- Two named secondary sources: fit a fact with no primary; label the
  gap.
Choose the source by who is best placed to know and who may be biased.

Sources: [S82], [S14114].
