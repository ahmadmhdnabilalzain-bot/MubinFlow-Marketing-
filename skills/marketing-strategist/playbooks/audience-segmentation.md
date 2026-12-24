# Playbook: audience and segmentation

Verified: 2026-12-14 (method file; the Choosing and traps sections added
today are the agency's own judgment, no vendor page governs it).

Feeds the `research-dossier` and `marketing-strategy`.

## Trigger

New account, new product line, or results that differ sharply by
customer type.

## Inputs

Artifacts consumed: `client-brief`; `research-dossier` (in progress).

Client customer records (orders, bookings, CRM), review text, search
data, platform audience reports, sales or front-desk conversations.

## Steps

1. **Pull the customer base.** Export the last 12 months of customers
   with value, first product, source and city or area. Done when you
   can rank customers by lifetime value and see the top 20%.
2. **Segment by behaviour and need, not by age.** Group customers by
   what they bought first, why they came (the job, see
   [jobs to be done](../frameworks/jobs-to-be-done.md)) and what they are
   worth. Demographics describe segments; they do not define them.
   Done when you have three to six segments and each has a size, a
   value and a source of evidence.
3. **Add language and nationality only where behaviour differs.** In the
   UAE the split by language and community can change channel and
   message ([UAE](../uae.md)). Check whether conversion, value or
   repeat rate differs; if not, do not split. Done when each split is
   backed by a number or dropped.
4. **Interview.** The client (not an agent) speaks to 8 to 12 customers from
   our guide, including two lost ones and two high-value ones; 25 minutes
   each. Done when you have quotes for the trigger event, the alternatives
   considered, the anxieties and the decision criteria.
5. **Find category entry points.** From interviews, search queries and
   reviews, list the situations and cues that make someone think of the
   category ([STP and entry points](../frameworks/stp-and-entry-points.md)).
   Done when you hold a ranked list of ten to twenty with evidence.
6. **Choose the target.** Rank segments on size, value, ease to reach and
   fit with what the client does best. Pick one primary and at most
   one secondary segment. Done when the choice and the rejected
   segments are written with reasons.
6b. **Odds from the mix.** Use when you know a trait's share among
   lapsed customers and among active ones and must say what drives
   the lapse, or where to put test money.
   1. Odds = share over (1 minus share), for each group. The ratio of
      the two odds says how much likelier the trait is among the
      lapsed. Check n for each group; under 60, or fewer than 10
      people with the trait, is direction only.
   2. Split the test budget across the causes in proportion to
      likelihood, with a floor so each cell reaches its minimum
      conversions. Write cell size and AED. A cause that cannot
      reach the floor is dropped, not starved.
   Apply by reading: `scripts/test-math.mjs odds` and `... cells` (see the
   top of the script). Done when the ratio, the n check and the cell
   table with AED exist. Worked case:
   [Badiya Tours](../examples/odds-and-reach-badiya-tours.md).
7. **Map what the segment knows.** Using
   [audience knowledge](../frameworks/audience-knowledge.md), mark each
   fact needed to act as knows, partly, does not know or unknown, with
   its evidence label (measured, observed, inferred, assumed). Done
   when the persona's "explain" and "skip" lists exist and every
   assumed row has a test or a reason to wait.
8. **Write personas as decision briefs.** One page per target segment:
   situation, job, trigger, alternatives, anxieties, deciding factors,
   where they look, what proof they accept, language, what they know
   and what needs explaining. Which motive leads, emotional or
   rational ([motivation](../frameworks/motivation-and-message.md)). No
   stock photo
   names or invented hobbies. Done when a copywriter could write for
   this person using only the page.
9. **Size the target** with [market sizing](../frameworks/market-sizing.md)
   and mark reachable audience by channel. Done when the reachable
   number per channel is stated with its source.

## Choosing

- Existing customers and data: segment by need and behaviour, test with
  value per segment.
- No customer data: interview and review mining first; label segments as
  hypotheses.
- Small budget: one segment, one entry point, one channel.
- Different languages: treat language as a channel property, not a
  segment by itself; check behaviour differs.
- Platform audiences: use them to reach a segment, never to define one.

## More traps

- Segments too fine to serve at the budget.
- Persona names and photos with no evidence behind them.

## Decision points

- No customer data yet (new business): use competitor review mining,
  search data and five to eight interviews with likely buyers; grade the
  personas `assumed` and schedule validation at day 60.
- Fewer than 100 customers: segment by qualitative groups only; no
  percentages.
- The client wants everyone: show the cost per segment reached and pick
  the segment with the best payback; do not average.

## Quality gate

Each persona traces to at least two kinds of evidence (data, interviews,
reviews, search). Targeting choices exclude something. Language needs
are stated per segment.

## Failure modes

- Personas written from the client's imagination. Detect: no source
  tags, generic hobbies. Fix: cite or mark assumed.
- Interviewing only happy customers. Fix: include lost and
  price-switched buyers.
- Over-splitting: ten segments for a budget of AED 12,000. Fix: merge
  until each segment can fund its own test.
- Treating platform interest targeting as an audience definition.

## Effort

One to two days with data in hand; interviews add a week of elapsed
time. Ask the client to start booking them on day one.
